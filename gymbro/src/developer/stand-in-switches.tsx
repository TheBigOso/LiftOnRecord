/**
 * Stand-in switches: let a developer try the app as the hidden Free plan (everyone is Pro for now), with a workout in progress,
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
      <SwitchRow
        label="Test: show the Free plan"
        detail="Test only. Everyone has every feature free for now; this shows the hidden Free plan, with ads and locked cards"
        on={session.plan === 'free'}
        onChange={(on) => setSession(on ? { plan: 'free', proEndsInDays: null } : { plan: 'pro' })}
        testID="dev-switch-free-plan"
      />
      {/*
        A Pro that was bought. Everyone reads as Pro for now without paying, so without this switch nothing in the
        panel could set paidPro and the paid wording ("Pro, monthly", the renewal date, Manage subscription,
        Restore purchases) could not be reached at all (GYM-278.3).
      */}
      <SwitchRow
        label="Test: a Pro that was bought"
        detail="Test only. On reads as a paid Pro: its plan, renewal date and Manage subscription instead of Pro, free for now"
        on={session.plan === 'pro' && session.paidPro}
        onChange={(on) =>
          setSession(on ? { plan: 'pro', paidPro: true } : { plan: 'pro', paidPro: false, proEndsInDays: null })
        }
        testID="dev-switch-paid-pro"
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
