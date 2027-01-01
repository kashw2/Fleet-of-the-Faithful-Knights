import {Ballot, Candidate, Group, Permission, User, UserPermissionMapping, Vote} from "@kashw2/lib-ts";
import {Some} from "funfix-core";
import {IO} from "funfix";
import {List} from "immutable";
import {Request} from "mssql";
import {Database} from "../src/db/database";
import {DbRequest} from "../src/db/db-request";
import {DbProcedures} from "../src/db/procedures/db-procedures";

const hostile = `it's'; DROP TABLE Users; --`;

interface Call {
  procedure: string;
  parameters: Record<string, unknown>;
}

/**
 * Uses a real mssql Request so parameter names and types are validated, only the network calls are replaced
 */
function recordCalls(recordset: unknown = [{'': '[]'}]): { procedures: DbProcedures, calls: Call[] } {
  const calls: Call[] = [];
  const pool = {
    query: (sql: string) => {
      calls.push({procedure: sql, parameters: {}});
      return Promise.resolve({recordset});
    },
    request: () => {
      const request: any = new Request();
      request.execute = (procedure: string) => {
        const parameters = Object.keys(request.parameters)
          .reduce((acc, name) => ({...acc, [name]: request.parameters[name].value}), {});
        calls.push({procedure, parameters});
        return Promise.resolve({recordset});
      };
      return request;
    },
  };
  const db = {getConnection: () => IO.pure(pool)} as unknown as Database;
  return {procedures: new DbProcedures(new DbRequest(db)), calls};
}

const user = new User(Some('1'), Some(hostile));
const candidate = new Candidate(Some('1'), Some(hostile));
const group = new Group(Some('1'), Some(hostile));
const permission = new Permission(Some('1'), Some(hostile));
const ballot = new Ballot(Some('1'), Some(user), Some(hostile));
const vote = new Vote(Some('1'), Some(user));
const mapping = new UserPermissionMapping(Some(hostile));

const cases: [string, string[], (p: DbProcedures) => PromiseLike<unknown>][] = [
  ['ssp_json_InsertBallot', ['Json', 'VoteId', 'ModifiedBy'], p => p.insert.insertBallot(ballot, hostile)(hostile)],
  ['ssp_json_InsertCandidate', ['Json', 'ModifiedBy'], p => p.insert.insertCandidate(candidate)(hostile)],
  ['ssp_json_InsertCandidates', ['Json', 'ModifiedBy'], p => p.insert.insertCandidates(List.of(candidate))(hostile)],
  ['ssp_json_InsertGroup', ['Json', 'ModifiedBy'], p => p.insert.insertGroup(group)(hostile)],
  ['ssp_json_InsertPermission', ['Json', 'ModifiedBy'], p => p.insert.insertPermission(permission)(hostile)],
  ['ssp_json_InsertUser', ['Json', 'ModifiedBy'], p => p.insert.insertUser(user)(hostile)],
  ['ssp_json_InsertUserPermissionMapping', ['Json', 'ModifiedBy'], p => p.insert.insertUserPermissionMapping(mapping)(hostile)],
  ['ssp_json_InsertVote', ['Json', 'ModifiedBy'], p => p.insert.insertVote(vote)(hostile)],
  ['ssp_json_UpdateCandidate', ['Json', 'CandidateId', 'ModifiedBy'], p => p.update.updateCandidate(candidate, hostile)(hostile)],
  ['ssp_json_UpdateGroup', ['Json', 'ModifiedBy'], p => p.update.updateGroup(group)(hostile)],
  ['ssp_json_UpdatePermission', ['Json', 'ModifiedBy'], p => p.update.updatePermission(permission)(hostile)],
  ['ssp_json_UpdateUser', ['Json', 'ModifiedBy'], p => p.update.updateUser(user)(hostile)],
  ['ssp_json_UpdateUserPermissionMapping', ['Json', 'ModifiedBy'], p => p.update.updateUserPermissionMapping(mapping)(hostile)],
  ['ssp_json_UpdateVote', ['Json', 'ModifiedBy'], p => p.update.updateVote(vote)(hostile)],
  ['ssp_json_DeleteCandidate', ['CandidateId'], p => p.delete.deleteCandidate(hostile)],
  ['ssp_json_DeleteGroup', ['GroupId'], p => p.delete.deleteGroup(hostile)],
  ['ssp_json_DeletePermission', ['PermissionId'], p => p.delete.deletePermission(hostile)],
  ['ssp_json_DeleteUser', ['UserId'], p => p.delete.deleteUser(hostile)],
  ['ssp_json_DeleteUserPermissionMapping', ['MappingId'], p => p.delete.deleteUserPermissionMapping(hostile)],
  ['ssp_json_DeleteVote', ['VoteId'], p => p.delete.deleteVote(hostile)],
  ['ssp_json_GetUser', ['DiscordId'], p => p.read.readUserByDiscordId(hostile)],
  ['ssp_json_GetUserPermissionMappings', ['UserId'], p => p.read.readUserPermissionMappings(hostile)],
  ['ssp_json_GetUsers', [], p => p.read.readUsers()],
];

describe('DbProcedures', () => {
  cases.forEach(([procedure, names, run]) => {
    it(`should send ${procedure} values as parameters`, async () => {
      const {procedures, calls} = recordCalls();
      await run(procedures);
      expect(calls.length).toEqual(1);
      expect(calls[0].procedure).toEqual(procedure);
      expect(Object.keys(calls[0].parameters)).toEqual(names);
      names.filter(name => name !== 'Json')
        .forEach(name => expect(calls[0].parameters[name]).toEqual(hostile));
    });
  });

  it('should send json unchanged', async () => {
    const {procedures, calls} = recordCalls();
    await procedures.insert.insertCandidate(candidate)('System');
    expect(JSON.parse(calls[0].parameters['Json'] as string).discord_username).toEqual(hostile);
  });

  it('should parse a returned json string', async () => {
    const {procedures} = recordCalls([{'': '{"id":"5"}'}]);
    const result: any = await procedures.read.readUserByDiscordId('1');
    expect(result.get().getId().get()).toEqual('5');
  });
});
