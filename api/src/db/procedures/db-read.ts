import {DbRequest} from "../db-request";
import {Either} from "funfix-core";
import {
  Ballot,
  BallotJsonSerializer,
  Candidate,
  CandidateJsonSerializer,
  Group,
  GroupJsonSerializer,
  Permission,
  PermissionJsonSerializer,
  User,
  UserJsonSerializer,
  UserPermissionMapping,
  UserPermissionMappingJsonSerializer,
  Vote,
  VoteJsonSerializer
} from "@kashw2/lib-ts";
import {List} from "immutable";
import {Future} from "funfix";

export class DbRead {

  constructor(private requests: DbRequest) {
  }

  readBallots(): Future<Either<string, List<Ballot>>> {
    return this.requests.sendRequestListSerialized('ssp_json_GetBallots', {}, BallotJsonSerializer.instance);
  }

  readCandidates(): Future<Either<string, List<Candidate>>> {
    return this.requests.sendRequestListSerialized('ssp_json_GetCandidates', {}, CandidateJsonSerializer.instance);
  }

  readGroups(): Future<Either<string, List<Group>>> {
    return this.requests.sendRequestListSerialized('ssp_json_GetGroups', {}, GroupJsonSerializer.instance);
  }

  readPermissions(): Future<Either<string, List<Permission>>> {
    return this.requests.sendRequestListSerialized('ssp_json_GetPermissions', {}, PermissionJsonSerializer.instance);
  }

  readUserByDiscordId(discordId: string): Future<Either<string, User>> {
    return this.requests.sendRequestSerialized('ssp_json_GetUser', {DiscordId: discordId}, UserJsonSerializer.instance);
  }

  readUserPermissionMappings(userId: string): Future<Either<string, List<UserPermissionMapping>>> {
    return this.requests.sendRequestListSerialized('ssp_json_GetUserPermissionMappings', {UserId: userId}, UserPermissionMappingJsonSerializer.instance);
  }

  readUsers(): Future<Either<string, List<User>>> {
    return this.requests.sendRequestListSerialized('ssp_json_GetUsers', {}, UserJsonSerializer.instance);
  }

  readVotes(): Future<Either<string, List<Vote>>> {
    return this.requests.sendRequestListSerialized('ssp_json_GetVotes', {}, VoteJsonSerializer.instance);
  }

}
