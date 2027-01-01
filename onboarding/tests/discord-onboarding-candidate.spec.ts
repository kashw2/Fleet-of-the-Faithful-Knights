import {DiscordGuildMember, DiscordUser} from "@kashw2/lib-external";
import {Some} from "funfix-core";
import {describe, test} from "vitest";
import {DiscordOnboardingCandidate} from "../src/templates/discord/discord-onboarding-candidate";

describe('DiscordOnboardingCandidate', () => {
  test('getDiscordUsername should keep apostrophes', t => {
    const member = new DiscordGuildMember(Some(new DiscordUser(Some('1'), Some("D'Artagnan"))));
    t.expect(new DiscordOnboardingCandidate(member).getDiscordUsername()).toEqual(Some("D'Artagnan"));
  });

  test('getDiscordUsername should keep apostrophes in a nickname', t => {
    const member = new DiscordGuildMember(Some(new DiscordUser(Some('1'))), Some("D'Artagnan"));
    t.expect(new DiscordOnboardingCandidate(member).getDiscordUsername()).toEqual(Some("D'Artagnan"));
  });
});
