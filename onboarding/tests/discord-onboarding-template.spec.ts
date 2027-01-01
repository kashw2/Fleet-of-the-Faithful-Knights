import {DiscordApi, DiscordGuildMember, DiscordUser} from "@kashw2/lib-external";
import {Candidate, FfkApi} from "@kashw2/lib-ts";
import {None, Some} from "funfix-core";
import {List} from "immutable";
import {afterEach, describe, test, vi} from "vitest";
import {DiscordOnboardingTemplate} from "../src/templates/discord/discord-onboarding-template";

function member(discordId: string): DiscordGuildMember {
  return new DiscordGuildMember(Some(new DiscordUser(Some(discordId))));
}

function cachedCandidate(discordId: string): Candidate {
  return new Candidate(None, None, Some(discordId));
}

/**
 * Runs the import and returns the Discord Ids that were submitted to the API
 */
async function importedIds(memberIds: string[], cachedIds: string[]): Promise<string[]> {
  const create = vi.fn((...args: any[]) => Promise.resolve(List()));
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(DiscordApi.prototype, 'getGuildMembers').mockReturnValue(Promise.resolve(List(memberIds.map(member))) as any);
  vi.spyOn(FfkApi.prototype, 'candidate').mockReturnValue({
    sendReadRequestList: () => Promise.resolve(List(cachedIds.map(cachedCandidate))),
    sendCreateRequestList: create,
  } as any);
  await new DiscordOnboardingTemplate().importCandidate();
  return create.mock.calls[0][2].candidates.map((c: any) => c.discord_id);
}

describe('DiscordOnboardingTemplate', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('importCandidate should only import members that are not already candidates', async t => {
    t.expect(await importedIds(['1', '2', '3'], ['1', '2'])).toEqual(['3']);
  });

  test('importCandidate should not import a member matching the only candidate', async t => {
    t.expect(await importedIds(['1'], ['1'])).toEqual([]);
  });

  test('importCandidate should import every member when there are no candidates', async t => {
    t.expect(await importedIds(['1', '2'], [])).toEqual(['1', '2']);
  });
});
