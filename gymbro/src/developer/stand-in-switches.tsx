/**
 * Stand-in switches: let a developer try the app as Free or Pro, with a workout in progress,
 * on a first day with no ads, and so on. They only change this device's stand-in session
 * (src/state/session.ts) and reset on reload. They give no one any access: once accounts live on
 * the server (GYM-43.1, GYM-75), the server decides the plan and developer status, not these switches.
 */

import { Text } from 'react-native';

import { type } from '@/constants/theme';
import { setSession, useSession } from '@/state/session';
import { setAppTeamAdmin, useAppTeamAdmin } from '@/workout/app-team';

import { Section, SwitchRow } from './parts';
import { setOwnerView, useDeveloperPanel } from './store';

export function StandInSwitches() {
  const session = useSession();
  const { ownerView } = useDeveloperPanel();
  const appTeamAdmin = useAppTeamAdmin();
  return (
    <Section title="Stand-in switches" testID="dev-switches">
      <Text style={type.small}>
        For trying screens before the server is built. They change only this device and reset on reload.
      </Text>
      {/*
        On is a Pro that was bought, so the paid wording ("Pro, monthly", the renewal date, Manage subscription)
        can be reached from here while everyone gets Pro for now. Off is Free. Without paidPro the switch only ever
        showed "Pro, free for now" (GYM-278.3), so the paid wording could not be tried at all.
      */}
      <SwitchRow
        label="Pro plan"
        detail="On is a Pro that was bought; off is Free, with ads and locked cards"
        on={session.plan === 'pro' && session.paidPro}
        onChange={(on) =>
          setSession(on ? { plan: 'pro', paidPro: true } : { plan: 'free', paidPro: false, proEndsInDays: null })
        }
        testID="dev-switch-pro"
      />
      <SwitchRow
        label="Workout in progress"
        detail="The Workout button opens the workout"
        on={session.workoutInProgress}
        onChange={(workoutInProgress) => setSession({ workoutInProgress })}
        testID="dev-switch-workout"
      />
      <SwitchRow
        label="First day, no ads"
        detail="A new account's first day has no banner ads"
        on={session.noAdsToday}
        onChange={(noAdsToday) => setSession({ noAdsToday })}
        testID="dev-switch-no-ads"
      />
      <SwitchRow
        label="Unfinished workout from an earlier day"
        detail="Home shows the unfinished workout card"
        on={session.unfinishedEarlier}
        onChange={(unfinishedEarlier) => setSession({ unfinishedEarlier })}
        testID="dev-switch-unfinished"
      />
      <SwitchRow
        label="Look at this panel as the owner"
        detail="Off shows what another developer sees: names only"
        on={ownerView}
        onChange={setOwnerView}
        testID="dev-switch-owner"
      />
      <SwitchRow
        label="Admin: reply as the app team"
        detail="Comments show Reply as app team, with the orange App team badge"
        on={appTeamAdmin}
        onChange={setAppTeamAdmin}
        testID="dev-switch-app-team"
      />
    </Section>
  );
}
