/**
 * Screen 1, Sign in (GYM-03, GYM-97, GYM-101, GYM-110, GYM-111, GYM-93, GYM-148, GYM-227, GYM-228).
 *
 * Create account and Forgot password each open their own step on this screen (GYM-227, GYM-228, Ryan 2026-12-08):
 * Create account asks for the email, the password, and the 13 or older box; Forgot password asks for the email
 * and sends the reset link. The email typed on one step is carried to the next. Back (the link, the phone's back
 * button, or on the web the browser's own back button) returns to the sign-in form. On the web the open step is part
 * of the address (?step=create, ?step=forgot), so the browser's back button closes it instead of leaving Sign in.
 *
 * Confirm email is on in Supabase and stays on (Ryan, 2026-12-20: he wants to know the address is really the
 * person's). So two screens exist for the person whose email is not confirmed yet: Sign in shows
 * "Confirm your email first" with a "Send the confirmation again" button under it (GYM-316), and Create account
 * ends on Check your email, which names the address in full and has the same button (GYM-317). Both share the
 * one 20 second per-address wait in src/auth/link-wait.ts (GYM-107).
 *
 * Switch off (the default): everything that needs the server is a stand-in. Pressing Sign in or Create account
 * lets the person in as a test user, and Apple, Google and Facebook only say they are not connected yet.
 * The checks and messages that need no server are real.
 *
 * Switch on (server wave 2, stream s6): the same screen calls Supabase auth through src/auth/server.ts. Email and
 * password, Create account, the email link, Forgot password, Apple, Google and Facebook (PKCE) are real. Which
 * step shows comes from the server: the profile name step while the account has no profile, the two-factor step
 * for the owner and developers at aal1 (src/auth/mfa.tsx), and Set a new password after a reset link. Once the
 * person is through, the screen sends them on (Home, or the ad on Free). The Test only box is hidden.
 */

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { afterRefusedSignIn, messageAfterTyping, standInWrongLogin, type Refusal } from '@/auth/wrong-login';
import {
  assignNumber,
  emailProblem,
  messages,
  NOT_CONFIRMED,
  passwordRuleProblem,
  profileNameProblem,
} from '@/auth/rules';
import { linkSecondsLeft, linkWaitLabel, linkWaits, noteLinkSent } from '@/auth/link-wait';
import { Button, TextLink } from '@/components/button';
import { CheckBox } from '@/components/check-box';
import { TextField, type TextFieldHandle } from '@/components/text-field';
import { colors, fonts, spacing, textSize, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { href, screens } from '@/shell/routes';
import { areaHidden } from '@/slim/slim-loop';
import { getSession, setSession, useSession, type Session } from '@/state/session';

// The flag is read in place in each require condition below, not through serverBuild from @/server/gate: the
// build folds only a literal condition it can see right there, before it collects require() calls, so an imported
// (or even a local) serverBuild would leave the require (and supabase-js) in a switch-off bundle.

const taglinePhone = "Every exercise, animated in 3D. Log your sets and see what's working.";
const taglineShort = 'Every exercise, animated in 3D.';
const taglineMore = 'See which muscles work, log your sets in a couple of taps, and watch your numbers move.';

// The Test only box (GYM-93) is loaded only in test builds. A production build has neither the
// development mode nor the test flag, so this line is removed from it along with the whole file.
// To make a test build of the web app: EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web
const TestBox: typeof import('@/auth/test-box').TestBox | null =
  __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('@/auth/test-box').TestBox
    : null;

// Quick sign in (test builds only, removed before release): signs in the shared test account named in the local,
// git-ignored .env as EXPO_PUBLIC_QUICK_LOGIN_EMAIL and EXPO_PUBLIC_QUICK_LOGIN_PASSWORD, so testing with the server
// on does not need typing every time. A production build has neither flag, so these fold away to undefined.
const quickLogin: { email: string; password: string } | null =
  (__DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1') &&
  process.env.EXPO_PUBLIC_QUICK_LOGIN_EMAIL &&
  process.env.EXPO_PUBLIC_QUICK_LOGIN_PASSWORD
    ? { email: process.env.EXPO_PUBLIC_QUICK_LOGIN_EMAIL, password: process.env.EXPO_PUBLIC_QUICK_LOGIN_PASSWORD }
    : null;

// Server and sign-in builds: the auth adapter and the two server-only steps. With both switches off the minifier
// drops these lines with everything behind them, so the bundle has no server code (check-sync.py step 4).
// Two literals, both read in place (GYM-97): EXPO_PUBLIC_USE_SERVER turns on all sixteen server areas, and
// EXPO_PUBLIC_USE_SERVER_AUTH turns on sign-in alone (src/server/sign-in-switch.ts). With both empty the build
// folds the condition to false and the adapter, supabase-js with it, is not in the bundle.
/* eslint-disable @typescript-eslint/no-require-imports */
const live: typeof import('@/auth/server') | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1' || process.env.EXPO_PUBLIC_USE_SERVER_AUTH === '1' ? require('@/auth/server') : null;
const MfaStep: typeof import('@/auth/mfa').MfaStep | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1' || process.env.EXPO_PUBLIC_USE_SERVER_AUTH === '1' ? require('@/auth/mfa').MfaStep : null;
const NewPasswordStep: typeof import('@/auth/new-password').NewPasswordStep | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1' || process.env.EXPO_PUBLIC_USE_SERVER_AUTH === '1'
    ? require('@/auth/new-password').NewPasswordStep
    : null;
/* eslint-enable @typescript-eslint/no-require-imports */

type AuthServer = import('@/auth/server').AuthServer;
type AuthSnapshot = import('@/auth/server').AuthSnapshot;

/** The auth server when this build talks to the server at run time, else null (the stand-in screen). */
const auth: AuthServer | null = live && live.serverOn() ? live.authServer() : null;
auth?.start();

const noSubscribe = () => () => {};

function useAuthSnapshot(): AuthSnapshot | null {
  return useSyncExternalStore(
    auth ? auth.subscribe : noSubscribe,
    () => auth?.getSnapshot() ?? null,
    () => null
  );
}

/**
 * Where a person goes once they are through every step (GYM-97): Home on Pro or on a no-ads day, else the ad.
 * The slim app (GYM-314) hides the Developer panel and the ad screen, so sign in lands on Home. Nothing is
 * deleted: one line in src/slim/slim-loop.ts brings either landing back.
 */
function goOnward(session: Session, toDeveloper: boolean) {
  if (toDeveloper && session.isDeveloper && !areaHidden('developer')) {
    router.replace(href(screens.developer.path));
    return;
  }
  const home = areaHidden('ads') || session.plan === 'pro' || session.noAdsToday;
  router.replace(href(home ? screens.home.path : screens.ad.path));
}

type Step = 'sign-in' | 'create-account' | 'forgot-password' | 'check-email' | 'profile-name' | 'mfa' | 'new-password';

/** The steps the person moves between by themselves (the rest come from the server, or from the stand-in). */
type FormStep = 'sign-in' | 'create-account' | 'forgot-password';

/**
 * Web: the Create account and Forgot password steps live in the address (GYM-227), so the browser's own back button
 * closes them. Opening one from the sign-in form adds a browser entry; Back (the link) goes back over it.
 */
const isWeb = Platform.OS === 'web';
const stepParams = { 'create-account': 'create', 'forgot-password': 'forgot' } as const;

/** The form step named in the address (?step=create or ?step=forgot), or null. */
function formStepFromParam(value: unknown): 'create-account' | 'forgot-password' | null {
  if (value === stepParams['create-account']) return 'create-account';
  if (value === stepParams['forgot-password']) return 'forgot-password';
  return null;
}

/** Set while the browser entry for the open step is one this screen added, so Back can go back over it. */
let stepEntryAdded = false;

/** Web: leaves the step in the address, going back over its entry when this screen added it. */
function leaveStepEntry() {
  if (stepEntryAdded) {
    stepEntryAdded = false;
    window.history.back();
    return;
  }
  router.setParams({ step: undefined });
}

/** One value of an address parameter, or null (expo-router gives an array when a name is repeated). */
function one(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return typeof value === 'string' ? value : null;
}

/** The step the server says this person is on, or null for the sign-in form. */
function serverStep(snap: AuthSnapshot | null): Step | null {
  if (!snap || snap.auth.status !== 'signed-in') return null;
  if (snap.recovering) return 'new-password';
  if (snap.stage === 'needs-profile') return 'profile-name';
  if (snap.stage === 'needs-two-factor') return 'mfa';
  return null;
}

export default function SignInScreen() {
  const size = useScreenSize();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [localStep, setStep] = useState<Step>('sign-in');
  // GYM-318: Create account was opened to fix a wrong address, so it opens in the Email box, not the password.
  const [fixAddress, setFixAddress] = useState(false);
  const wide = size !== 'phone';
  const snap = useAuthSnapshot();
  const session = useSession();
  const params = useLocalSearchParams<{
    step?: string;
    code?: string;
    error?: string;
    error_code?: string;
    error_description?: string;
  }>();
  // GYM-109: a link or a provider that came back with a problem says it in our own plain words, never in the
  // server's. linkProblemMessage gives null for a person who backed out, and then nothing is shown at all.
  const [linkMessage, setLinkMessage] = useState<string | null>(
    auth && live ? live.linkProblemMessage(one(params.error), one(params.error_code), one(params.error_description)) : null
  );
  // GYM-320: the link ran out of time or had already been used. The sign-in form puts "Send the confirmation
  // again" under the message, so the person has a way forward instead of a dead end.
  const [needsNewLink] = useState(() =>
    auth && live ? live.linkNeedsNewOne(one(params.error), one(params.error_code), one(params.error_description)) : false
  );
  // One email for every step, so what was typed on one is there on the next (GYM-227, GYM-228).
  const [email, setEmail] = useState('');
  // The address Check your email names, kept exactly as it was typed (GYM-317), so a typo is there to be seen.
  const [sentTo, setSentTo] = useState('');
  const fromServer = auth ? serverStep(snap) : null;
  // Web: the form step comes from the address; the profile name step (switch off) stays local.
  const urlStep = isWeb ? formStepFromParam(params.step) : null;
  const localOwnsStep = localStep === 'profile-name' || localStep === 'check-email';
  const shownLocal: Step = isWeb && !localOwnsStep ? (urlStep ?? 'sign-in') : localStep;
  const step: Step = fromServer ?? (auth && shownLocal === 'profile-name' ? 'sign-in' : shownLocal);
  const ready = snap?.stage === 'ready' && !snap.recovering;
  // Set once the person comes back from Create account or Forgot password, so the cursor returns to the Email box
  // instead of being lost (web keyboard and screen reader users).
  const [cameBack, setCameBack] = useState(false);
  const goTo = (next: FormStep) => {
    if (next === 'sign-in') setCameBack(true);
    // The local step moves on both, not just on phones (GYM-318). A step that owns itself locally (Check your
    // email, the profile name) keeps shownLocal on itself whatever the address says, so leaving it for Create
    // account on the web used to change the address and nothing else: the screen stayed where it was.
    setStep(next);
    if (!isWeb) return;
    if (next === 'sign-in') {
      leaveStepEntry();
      return;
    }
    // From the sign-in form: a new browser entry for the step. From the other step: the same entry, so the
    // browser's back button and the Back link both return to the sign-in form.
    if (!urlStep) {
      window.history.pushState(window.history.state, '', window.location.href);
      stepEntryAdded = true;
    }
    router.setParams({ step: stepParams[next] });
  };

  // Web: the browser's back (or forward) button changed the step in the address.
  const [lastUrlStep, setLastUrlStep] = useState(urlStep);
  if (urlStep !== lastUrlStep) {
    setLastUrlStep(urlStep);
    if (!urlStep) setCameBack(true);
  }
  // A step that appears after the screen opened (opened here, or the browser's forward button) has the sign-in form
  // on the entry before it, so Back goes back over it; one in the address from the start (a reload or a link) does
  // not, so Back only takes it out of the address.
  const prevUrlStep = useRef<FormStep | null | undefined>(undefined);
  useEffect(() => {
    if (!urlStep) stepEntryAdded = false;
    else if (prevUrlStep.current === null) stepEntryAdded = true;
    else if (prevUrlStep.current === undefined) stepEntryAdded = false;
    prevUrlStep.current = urlStep;
  }, [urlStep]);

  // Web: once the server takes over (pick a profile name), the step leaves the address, so the browser's back
  // button from Home later does not land on Create account.
  useEffect(() => {
    if (isWeb && fromServer && formStepFromParam(params.step)) leaveStepEntry();
  }, [fromServer, params.step]);

  // Server builds: once the server takes over (pick a profile name, two-factor), signing out later lands on the
  // sign-in form, not on the step the person was on before.
  // (Set while rendering, the React way to follow a changed value without an extra effect pass.)
  const [lastFromServer, setLastFromServer] = useState<Step | null>(fromServer);
  if (fromServer !== lastFromServer) {
    setLastFromServer(fromServer);
    if (fromServer) setStep('sign-in');
  }

  // Android: the phone's back button on Create account, Forgot password or Check your email returns to the
  // sign-in form.
  useEffect(() => {
    if (step !== 'create-account' && step !== 'forgot-password' && step !== 'check-email') return;
    // (Android only: on the web the step is in the address and the browser's own back button closes it.)
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setCameBack(true);
      setStep('sign-in');
      return true;
    });
    return () => sub.remove();
  }, [step]);

  // Server builds: once the person is through every step (and session.ts has their facts), send them on.
  useEffect(() => {
    if (!auth || !ready || !session.signedIn) return;
    goOnward(getSession(), params.step === 'mfa');
  }, [ready, session.signedIn, params.step]);

  // Phones: an email link or Apple, Google or Facebook came back to liftonrecord://sign-in?code=... (the web page
  // finishes this by itself).
  useEffect(() => {
    if (!auth || Platform.OS === 'web' || typeof params.code !== 'string' || !params.code) return;
    void auth.exchangeCode(params.code).then((answer) => {
      if (!answer.ok) setLinkMessage(answer.message);
    });
  }, [params.code]);

  // The picture side takes about half the window and the form gets the rest, so a narrow tablet
  // or a computer window just over 1024 wide still leaves the form room (GYM-22).
  const heroWidth = size === 'desktop' ? Math.min(800, Math.round(width * 0.55)) : Math.min(520, Math.round(width * 0.45));
  const formWidth = width - heroWidth;
  const sidePadding = Math.max(spacing.xl, Math.min(size === 'desktop' ? 110 : 56, Math.round((formWidth - 420) / 2)));
  const compactHero = heroWidth < 400;

  const formPane = (
    <View
      style={[
        styles.formPane,
        wide && styles.formPaneWide,
        wide && { paddingHorizontal: sidePadding },
        !wide && styles.formPanePhone,
      ]}>
      {step === 'sign-in' ? (
        <SignInForm
          // A new message from a returned link starts the form again with it showing.
          key={linkMessage ?? ''}
          wide={wide}
          email={email}
          setEmail={setEmail}
          focusEmail={cameBack}
          onCreateAccount={() => goTo('create-account')}
          onForgotPassword={() => goTo('forgot-password')}
          onCheckEmail={(address) => {
            setSentTo(address);
            setStep('check-email');
          }}
          startMessage={linkMessage}
          needsNewLink={needsNewLink}
        />
      ) : null}
      {step === 'create-account' ? (
        <CreateAccountStep
          email={email}
          setEmail={setEmail}
          fixAddress={fixAddress}
          onBack={() => goTo('sign-in')}
          onForgotPassword={() => goTo('forgot-password')}
          onSent={(address) => {
            // Web: the step leaves the address first, the same as a new account does below.
            if (isWeb) leaveStepEntry();
            setSentTo(address);
            setStep('check-email');
          }}
          onNewAccount={() => {
            // Web: the step leaves the address first, so the browser's back button from Home later does not land
            // on Create account.
            if (isWeb) leaveStepEntry();
            setStep('profile-name');
          }}
        />
      ) : null}
      {step === 'forgot-password' ? (
        <ForgotPasswordStep email={email} setEmail={setEmail} onBack={() => goTo('sign-in')} />
      ) : null}
      {step === 'check-email' ? (
        <CheckEmailStep
          address={sentTo}
          onBack={() => {
            setEmail(sentTo);
            setCameBack(true);
            setStep('sign-in');
          }}
          // GYM-318: the address was typed wrong. Back to Create account with it filled in and the Email box
          // focused, so the typo can be fixed and the account made again at the right address.
          onChangeAddress={() => {
            setEmail(sentTo);
            setFixAddress(true);
            goTo('create-account');
          }}
        />
      ) : null}
      {step === 'profile-name' ? <ProfileNameStep onBack={() => setStep('sign-in')} /> : null}
      {step === 'mfa' && auth && MfaStep ? (
        <MfaStep
          start={auth.startTwoFactor}
          verify={auth.verifyTwoFactor}
          onSignOut={() => void auth.signOut()}
          onDone={() => undefined}
        />
      ) : null}
      {step === 'new-password' && auth && NewPasswordStep ? (
        <NewPasswordStep save={auth.setNewPassword} onSignOut={() => void auth.signOut()} />
      ) : null}
    </View>
  );

  // On a tablet or computer the picture panel stays put and only the form side scrolls.
  if (wide) {
    return (
      <View style={[styles.screen, styles.wideRow]} testID="screen-1">
        <View style={[styles.hero, { width: heroWidth }, compactHero && styles.heroCompact]}>
          <Text style={styles.wordmark}>Lift On Record</Text>
          <View style={styles.heroText}>
            <Text
              accessibilityRole="header"
              style={[styles.heroTitle, heroWidth > 600 && styles.heroTitleDesktop, compactHero && styles.heroTitleCompact]}
              testID="tagline">
              {taglineShort}
            </Text>
            <Text style={styles.heroMore}>{taglineMore}</Text>
          </View>
        </View>
        <ScrollView
          style={styles.formScroll}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.formScrollBody}>
          {formPane}
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      testID="screen-1">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scrollBody, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.phoneHead}>
          <Text style={[styles.wordmark, { fontSize: 44 }]}>Lift On Record</Text>
          <Text accessibilityRole="header" style={styles.phoneTagline} testID="tagline">
            {taglinePhone}
          </Text>
        </View>
        {formPane}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type Said = { text: string; problem: boolean } | null;

/**
 * One call to the server at a time for a step; a refusal is shown, a note (for example "check your email") too.
 * Gives back `busy` so the step can show it on its button.
 */
function useRunner(say: (text: string, problem?: boolean) => void) {
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const run = (
    work: () => Promise<import('@/auth/server').Outcome>,
    done?: () => void,
    refused?: (answer: { message: string; code?: string; retryAfter?: number }) => void,
    /** Takes a note ("check your email") instead of it going on the message line (GYM-317). */
    noted?: (note: string) => void,
  ) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    void work()
      .then((answer) => {
        if (!answer.ok) {
          say(answer.message);
          refused?.(answer);
        } else if (answer.note && noted) noted(answer.note);
        else if (answer.note) say(answer.note, false);
        else done?.();
      })
      .finally(() => {
        busyRef.current = false;
        setBusy(false);
      });
  };
  return { run, busy };
}

/** The message line every step has: read out by screen readers as soon as it changes. */
function MessageLine({ message, testID, inRow = false }: { message: Said; testID: string; inRow?: boolean }) {
  return (
    <Text
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      testID={testID}
      style={[styles.message, inRow && styles.messageInRow, message && !message.problem && styles.messageNote]}>
      {message?.text ?? ''}
    </Text>
  );
}

function SignInForm({
  wide,
  email,
  setEmail,
  focusEmail = false,
  needsNewLink = false,
  onCreateAccount,
  onForgotPassword,
  onCheckEmail,
  startMessage,
}: {
  wide: boolean;
  email: string;
  setEmail: (value: string) => void;
  focusEmail?: boolean;
  onCreateAccount: () => void;
  onForgotPassword: () => void;
  /** Test builds only: opens Check your email with the address in the box, with no server (GYM-317). */
  onCheckEmail: (address: string) => void;
  startMessage?: string | null;
  /** GYM-320: the link that brought the person here was expired or already used. */
  needsNewLink?: boolean;
}) {
  const { plan } = useSession();
  const emailRef = useRef<TextFieldHandle>(null);
  const passwordRef = useRef<TextFieldHandle>(null);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<Said>(startMessage ? { text: startMessage, problem: true } : null);
  // GYM-316: the server turned this sign in down because the email was never confirmed. While it is set, the
  // "Send the confirmation again" button is under the message, so the person is not stuck with nothing to press.
  //
  // GYM-320 starts it true as well when the link that brought the person here had run out or been used already.
  // That link is a dead end on its own: this puts the same button under the same message. Which kind of link it
  // was cannot be told from the address Supabase returns, so "Forgot password?" sits beside it for a reset one.
  const [notConfirmed, setNotConfirmed] = useState(needsNewLink === true);

  const say = (text: string, problem = true) => setMessage({ text, problem });
  const { run } = useRunner(say);

  // GYM-107: after a sign-in link, the button waits 20 seconds before it sends another to that email.
  const [now, setNow] = useState(() => Date.now());
  const linkWait = linkSecondsLeft(linkWaits, email, now);
  useEffect(() => {
    if (linkWait <= 0) return;
    const timer = setTimeout(() => setNow(Date.now()), 250);
    return () => clearTimeout(timer);
  }, [linkWait, now]);
  const startLinkWait = (address: string, seconds?: number) => {
    noteLinkSent(linkWaits, address, Date.now(), seconds);
    setNow(Date.now());
  };

  const focusBox = (ref: { current: TextFieldHandle | null }) => ref.current?.focus();

  /** Where a person goes after any successful sign in (GYM-97). */
  const afterSignIn = () => {
    setSession({ signedIn: true });
    // The slim app (GYM-314) hides the ad screen, so this lands on Home.
    router.replace(href(areaHidden('ads') || plan === 'pro' ? screens.home.path : screens.ad.path));
  };

  const checkEmailAndPassword = (): boolean => {
    const emailMessage = emailProblem(email);
    if (emailMessage) {
      say(emailMessage);
      focusBox(emailRef);
      return false;
    }
    if (!password) {
      say(messages.passwordFirst);
      focusBox(passwordRef);
      return false;
    }
    return true;
  };

  // GYM-108: a wrong email or a wrong password shows one message; the email stays and the password box is cleared.
  const refusedSignIn = (answer: Refusal) => {
    const next = afterRefusedSignIn({ email, password }, answer);
    setNotConfirmed(answer.code === 'email_not_confirmed' || answer.message === NOT_CONFIRMED);
    say(next.message);
    if (next.password !== password) {
      setPassword(next.password);
      focusBox(passwordRef);
    }
  };
  // Typing again in either box clears that one message (GYM-108).
  const typed = () => setMessage((m) => messageAfterTyping(m));

  const signIn = () => {
    if (!checkEmailAndPassword()) return;
    if (auth) {
      // The screen sends the person on once the server says they are through (see SignInScreen).
      run(() => auth.signIn(email, password), () => setMessage(null), refusedSignIn);
      return;
    }
    afterSignIn(); // Stand-in: the real check against the server comes with GYM-97.1.
  };

  // Test builds only: what a refused sign in looks like, without a server (GYM-108).
  const testWrongPassword = () => {
    if (!checkEmailAndPassword()) return;
    refusedSignIn(standInWrongLogin);
  };

  // Test builds only: what an unconfirmed email looks like on sign in, without a server (GYM-316). The server
  // answers email_not_confirmed; this is the same answer, so the message and the resend button are the real ones.
  const testNotConfirmed = () => {
    if (!checkEmailAndPassword()) return;
    refusedSignIn({ message: NOT_CONFIRMED, code: 'email_not_confirmed' });
  };

  // Test builds only: opens Check your email with the address in the box, without a server (GYM-317).
  const testCheckEmail = () => {
    const problem = emailProblem(email);
    if (problem) {
      say(problem);
      focusBox(emailRef);
      return;
    }
    onCheckEmail(email);
  };

  const emailLink = () => {
    const problem = emailProblem(email);
    if (problem) {
      say(problem);
      focusBox(emailRef);
      return;
    }
    // During the wait nothing is sent and the "link sent" message stays (GYM-107).
    if (linkSecondsLeft(linkWaits, email, Date.now()) > 0) return;
    const address = email;
    if (auth) {
      run(
        () => auth.sendSignInLink(address),
        () => {
          startLinkWait(address);
          say(messages.signInLinkSent, false);
        },
        // The server's own wait (a second device, or a reloaded page): wait the seconds it gives.
        (answer) => {
          if (answer.retryAfter) startLinkWait(address, answer.retryAfter);
        },
      );
      return;
    }
    startLinkWait(address);
    say(messages.signInLinkSent + messages.standInNote, false);
  };

  /**
   * GYM-316: sends the confirmation email again, to the person who never got the first one. It shares the email
   * link's 20 second per-address wait (GYM-107), so the button greys out and counts down the same way.
   */
  const resendConfirm = () => {
    const problem = emailProblem(email);
    if (problem) {
      say(problem);
      focusBox(emailRef);
      return;
    }
    // Pressed again inside the wait: nothing is sent and the message on screen stays.
    if (linkSecondsLeft(linkWaits, email, Date.now()) > 0) return;
    const address = email;
    if (auth) {
      run(
        () => auth.resendConfirmation(address),
        () => {
          startLinkWait(address);
          say(messages.confirmSent, false);
        },
        (answer) => {
          // The server's own wait (a second device, or a reloaded page): wait the seconds it gives.
          if (answer.retryAfter) startLinkWait(address, answer.retryAfter);
        },
      );
      return;
    }
    startLinkWait(address);
    say(messages.confirmSent + messages.standInNote, false);
  };

  const notConnected = (which: string) =>
    say(`Continue with ${which} is not connected yet in this build.`, false);

  const continueWith = (provider: 'apple' | 'google' | 'facebook', which: string) => {
    if (auth) {
      run(() => auth.continueWith(provider));
      return;
    }
    notConnected(which);
  };

  const testSignIn = (workoutInProgress: boolean) => {
    // Test builds only: skips the ad and opens Home (GYM-93).
    setSession({ signedIn: true, workoutInProgress });
    router.replace(href(screens.home.path));
  };

  return (
    <View style={styles.form} testID="sign-in-step">
      {wide ? (
        <Text accessibilityRole="header" style={styles.formTitle}>
          Sign in
        </Text>
      ) : null}
      <Button label="Continue with Apple" testID="continue-apple" onPress={() => continueWith('apple', 'Apple')} />
      <Button label="Continue with Google" testID="continue-google" onPress={() => continueWith('google', 'Google')} />
      <Button label="Continue with Facebook" testID="continue-facebook" onPress={() => continueWith('facebook', 'Facebook')} />
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={type.small}>or with email</Text>
        <View style={styles.dividerLine} />
      </View>
      <TextField
        ref={emailRef}
        label="Email"
        testID="email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          // The button belongs to the address the server turned down, so another address puts it away (GYM-316).
          if (text.trim() !== email.trim()) setNotConfirmed(false);
          typed();
        }}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        // Back from Create account or Forgot password: the cursor lands here on the web (no keyboard pop on phones).
        autoFocus={focusEmail && Platform.OS === 'web'}
        returnKeyType="next"
        // Enter in either box does the same as Sign in (GYM-97). With the Password box empty it asks for it.
        blurOnSubmit={false} // keeps the cursor in the box when Enter finds a problem
        onSubmitEditing={signIn}
      />
      <TextField
        ref={passwordRef}
        label="Password"
        testID="password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          typed();
        }}
        placeholder="Your password"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        // On a computer, pressing Enter in the Password box does the same as Sign in (GYM-22).
        blurOnSubmit={false}
        onSubmitEditing={signIn}
      />
      <View style={styles.messageRow}>
        <MessageLine message={message} testID="sign-in-message" inRow />
        {/* Opens its own step with the email carried over (GYM-228). */}
        <TextLink label="Forgot password?" testID="forgot-password" onPress={onForgotPassword} />
      </View>
      {/* GYM-316: under the "confirm your email first" message, so there is something to press. */}
      {notConfirmed ? (
        <Button
          label={linkWait > 0 ? linkWaitLabel(linkWait) : 'Send the confirmation again'}
          testID="resend-confirm"
          disabled={linkWait > 0}
          onPress={resendConfirm}
        />
      ) : null}
      <Button label="Sign in" variant="primary" testID="sign-in" onPress={signIn} />
      <View style={styles.linkRow}>
        {/* Opens its own step with the email carried over (GYM-227). */}
        <TextLink label="Create account" testID="create-account" onPress={onCreateAccount} />
        <TextLink
          label={linkWait > 0 ? linkWaitLabel(linkWait) : 'Email me a sign-in link'}
          testID="email-link"
          disabled={linkWait > 0}
          onPress={emailLink}
        />
      </View>
      {TestBox && !auth ? (
        <TestBox
          onNewSession={() => testSignIn(false)}
          onCurrentSession={() => testSignIn(true)}
          onWrongPassword={testWrongPassword}
          onNotConfirmed={testNotConfirmed}
          onCheckEmail={testCheckEmail}
        />
      ) : null}
      {quickLogin && auth ? (
        <Button
          label={`Quick sign in as ${quickLogin.email} (test only)`}
          variant="test"
          testID="quick-sign-in"
          onPress={() => run(() => auth.signIn(quickLogin.email, quickLogin.password), () => setMessage(null))}
        />
      ) : null}
    </View>
  );
}

/**
 * Create account, its own step (GYM-227, GYM-101). Email, password with the rule under it, the 13 or older box and
 * the Create account button. Switch on: auth.signUp; with email confirm on no session comes back, so Check your
 * email opens naming the address that was typed (GYM-317); an email that already has an account is told so
 * plainly, with Sign in and Forgot password beside it. Switch off: the stand-in goes on to pick a profile name
 * (there is no confirmation email to wait for), and the Test only box on Sign in opens Check your email.
 */
function CreateAccountStep({
  email,
  setEmail,
  fixAddress = false,
  onBack,
  onForgotPassword,
  onSent,
  onNewAccount,
}: {
  email: string;
  setEmail: (value: string) => void;
  /** GYM-318: opened to fix a wrong address, so the Email box is the one to start in, not the password. */
  fixAddress?: boolean;
  onBack: () => void;
  onForgotPassword: () => void;
  /** The account was made and the confirmation email went out: Check your email names the address (GYM-317). */
  onSent: (address: string) => void;
  onNewAccount: () => void;
}) {
  const emailRef = useRef<TextFieldHandle>(null);
  const passwordRef = useRef<TextFieldHandle>(null);
  const [password, setPassword] = useState('');
  const [ageOk, setAgeOk] = useState(false);
  const [message, setMessage] = useState<Said>(null);
  const [exists, setExists] = useState(false);
  const say = (text: string, problem = true) => setMessage({ text, problem });
  const { run, busy } = useRunner(say);
  // A good email carried over from the sign-in form: the cursor starts in the password box instead.
  // Normally a carried-over address is already right, so the password is the box to start in. When the address
  // is the thing being fixed (GYM-318) that is backwards: start in the Email box.
  const [startInPassword] = useState(() => !fixAddress && emailProblem(email) === null);

  const create = () => {
    setExists(false);
    const emailMessage = emailProblem(email);
    if (emailMessage) {
      say(emailMessage);
      emailRef.current?.focus();
      return;
    }
    if (!password) {
      say(messages.passwordFirst);
      passwordRef.current?.focus();
      return;
    }
    const rule = passwordRuleProblem(password);
    if (rule) {
      say(rule);
      passwordRef.current?.focus();
      return;
    }
    if (!ageOk) {
      say(messages.tickAge);
      return;
    }
    setMessage(null);
    if (auth) {
      // With a session back, the server's step (pick a profile name) shows by itself. With Confirm email on there
      // is no session and the server says to check the email, so Check your email opens with the address (GYM-317).
      run(
        () => auth.signUp(email, password),
        undefined,
        (answer) => setExists(answer.code === 'user_already_exists' || answer.code === 'email_exists'),
        () => onSent(email),
      );
      return;
    }
    onNewAccount(); // Stand-in: no confirm email yet. A new account goes on to pick a profile name.
  };

  return (
    <View style={styles.form} testID="create-account-step">
      <Text accessibilityRole="header" style={styles.formTitle}>
        Create account
      </Text>
      <TextField
        ref={emailRef}
        label="Email"
        testID="signup-email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setExists(false);
        }}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        autoFocus={!startInPassword}
        returnKeyType="next"
        blurOnSubmit={false}
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextField
        ref={passwordRef}
        label="Password"
        testID="signup-password"
        value={password}
        onChangeText={setPassword}
        placeholder="Pick a password"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        autoFocus={startInPassword}
        returnKeyType="go"
        blurOnSubmit={false}
        onSubmitEditing={create}
      />
      <Text style={type.small} testID="signup-password-rule">
        {messages.passwordRuleHint}
      </Text>
      <CheckBox label="I am 13 or older" testID="age-ok" checked={ageOk} onChange={setAgeOk} />
      <MessageLine message={message} testID="create-account-message" />
      {exists ? (
        <View style={styles.linkRow} testID="signup-exists">
          <TextLink label="Sign in" testID="signup-exists-sign-in" onPress={onBack} />
          <TextLink label="Forgot password?" testID="signup-exists-forgot" onPress={onForgotPassword} />
        </View>
      ) : null}
      <Button
        label={busy ? 'Creating account...' : 'Create account'}
        variant="primary"
        testID="create-account-submit"
        onPress={create}
      />
      <View style={styles.linkRow}>
        <TextLink label="Back to sign in" testID="create-account-back" onPress={onBack} />
      </View>
    </View>
  );
}

/**
 * Check your email, the step after Create account (GYM-317).
 *
 * Ryan keeps Confirm email on in Supabase on purpose, so everyone who signs up waits for a link. One line saying
 * "check your email" was not enough: it did not say where the email went, so a typed-wrong address looked the
 * same as a right one. This names the address in full, exactly as it was typed, says what to do, says what the
 * spam folder is for, and has the same "Send the confirmation again" button as Sign in, on the same 20 second
 * per-address wait (GYM-107, GYM-316).
 */
function CheckEmailStep({
  address,
  onBack,
  onChangeAddress,
}: {
  address: string;
  onBack: () => void;
  /** GYM-318: start Create account again with this address filled in, to fix a typo in it. */
  onChangeAddress: () => void;
}) {
  const [message, setMessage] = useState<Said>(null);
  const say = (text: string, problem = true) => setMessage({ text, problem });
  const { run, busy } = useRunner(say);

  // The same wait as the Sign in form and the email link: one per address, shared across the screen (GYM-107).
  const [now, setNow] = useState(() => Date.now());
  const wait = linkSecondsLeft(linkWaits, address, now);
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setNow(Date.now()), 250);
    return () => clearTimeout(timer);
  }, [wait, now]);
  const startWait = (seconds?: number) => {
    noteLinkSent(linkWaits, address, Date.now(), seconds);
    setNow(Date.now());
  };

  const resend = () => {
    if (linkSecondsLeft(linkWaits, address, Date.now()) > 0) return;
    if (auth) {
      run(
        () => auth.resendConfirmation(address),
        () => {
          startWait();
          say(messages.confirmSent, false);
        },
        (answer) => {
          if (answer.retryAfter) startWait(answer.retryAfter);
        },
      );
      return;
    }
    startWait();
    say(messages.confirmSent + messages.standInNote, false);
  };

  return (
    <View style={styles.form} testID="check-email-step">
      <Text accessibilityRole="header" style={styles.formTitle}>
        Check your email
      </Text>
      <Text style={type.small}>We sent a link to</Text>
      {/* The address in full, exactly as it was typed, so a typo in it is there to be seen (GYM-317). */}
      <Text style={styles.checkEmailAddress} testID="check-email-address" selectable>
        {address}
      </Text>
      <Text style={type.small}>
        Tap that link to confirm the address, then come back here and sign in. Until you do, the account cannot be
        signed in to.
      </Text>
      <Text style={type.small}>
        Nothing after a minute or two? Look in your spam or junk folder.
      </Text>
      {/*
        GYM-318: a wrong address used to be the end of the road. The email went somewhere the person cannot open,
        so they could not confirm, and sending it again only sent it to the same wrong place. This starts Create
        account again with the address filled in and the Email box focused.
      */}
      <Text style={type.small}>Typed the wrong address? Fix it and make the account again.</Text>
      <MessageLine message={message} testID="check-email-message" />
      <Button
        label={busy ? 'Sending...' : wait > 0 ? linkWaitLabel(wait) : 'Send the confirmation again'}
        variant="primary"
        testID="check-email-resend"
        disabled={wait > 0 || busy}
        onPress={resend}
      />
      <View style={styles.linkRow}>
        <TextLink label="Change the address" testID="check-email-change-address" onPress={onChangeAddress} />
        <TextLink label="Back to sign in" testID="check-email-back" onPress={onBack} />
      </View>
    </View>
  );
}

/**
 * Forgot password, its own step (GYM-228). The email box and Send reset link. Switch on: resetPasswordForEmail with
 * the same redirect as before, then a plain confirmation; the email limit reads "Too many emails just now".
 * Switch off: a stand-in confirmation.
 */
function ForgotPasswordStep({
  email,
  setEmail,
  onBack,
}: {
  email: string;
  setEmail: (value: string) => void;
  onBack: () => void;
}) {
  const emailRef = useRef<TextFieldHandle>(null);
  const [message, setMessage] = useState<Said>(null);
  const say = (text: string, problem = true) => setMessage({ text, problem });
  const { run, busy } = useRunner(say);

  const send = () => {
    const problem = emailProblem(email);
    if (problem) {
      say(problem);
      emailRef.current?.focus();
      return;
    }
    if (auth) {
      run(() => auth.sendPasswordReset(email), () => say(messages.passwordLinkSent, false));
      return;
    }
    say(messages.passwordLinkSent + messages.standInNote, false);
  };

  return (
    <View style={styles.form} testID="forgot-password-step">
      <Text accessibilityRole="header" style={styles.formTitle}>
        Forgot password
      </Text>
      <Text style={type.small}>Type your email and we will send you a link to set a new password.</Text>
      <TextField
        ref={emailRef}
        label="Email"
        testID="forgot-email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        autoFocus
        returnKeyType="send"
        blurOnSubmit={false}
        onSubmitEditing={send}
      />
      <MessageLine message={message} testID="forgot-password-message" />
      <Button label={busy ? 'Sending...' : 'Send reset link'} variant="primary" testID="forgot-send" onPress={send} />
      <View style={styles.linkRow}>
        <TextLink label="Back to sign in" testID="forgot-back" onPress={onBack} />
      </View>
    </View>
  );
}

/**
 * The step a brand new user sees once: pick a profile name (GYM-94, GYM-111). Switch off: the number comes from the
 * app. Switch on: the server checks the name while typing (name_problem) and create_profile gives the number.
 */
function ProfileNameStep({ onBack }: { onBack: () => void }) {
  const [name, setName] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const saving = useRef(false);

  // Server builds: the server's own name check, a moment after typing stops.
  useEffect(() => {
    if (!auth || profileNameProblem(name) !== null) return;
    let current = true;
    const timer = setTimeout(() => {
      void auth.nameProblem(name).then((found) => {
        if (current && found) setProblem(found);
      });
    }, 400);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [name]);

  const save = () => {
    const found = profileNameProblem(name);
    if (found) {
      setProblem(found);
      return;
    }
    if (auth) {
      if (saving.current) return;
      saving.current = true;
      // A brand new user then goes straight to Home, with no ad on the first day (GYM-111): the screen sends them.
      void auth
        .createProfile(name)
        .then((answer) => {
          if (!answer.ok) setProblem(answer.message);
        })
        .finally(() => {
          saving.current = false;
        });
      return;
    }
    const clean = name.trim();
    setSession({
      signedIn: true,
      profileName: `${clean}#${assignNumber()}`,
      noAdsToday: true,
      workoutInProgress: false,
    });
    // A brand new user goes straight to Home, with no ad on the first day (GYM-111).
    router.replace(href(screens.home.path));
  };

  return (
    <View style={styles.form} testID="profile-name-step">
      <Text accessibilityRole="header" style={styles.formTitle}>
        Pick a profile name
      </Text>
      <Text style={type.small}>
        2 to 24 characters: letters, numbers, spaces and underscores. We add a number after it so your name is yours alone.
      </Text>
      <TextField
        label="Profile name"
        testID="profile-name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setProblem(null);
        }}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <Text accessibilityLiveRegion="polite" accessibilityRole="alert" testID="profile-name-message" style={styles.message}>
        {problem ?? ''}
      </Text>
      <Button label="Continue" variant="primary" testID="profile-name-continue" onPress={save} />
      <View style={styles.linkRow}>
        <TextLink
          label="Back to sign in"
          testID="profile-name-back"
          // Server builds: the account exists already, so going back means signing out of it.
          onPress={auth ? () => void auth.signOut() : onBack}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollBody: { flexGrow: 1 },
  wideRow: { flexDirection: 'row' },
  formScroll: { flex: 1, minWidth: 0 },
  formScrollBody: { flexGrow: 1, justifyContent: 'center' },
  wordmark: { fontFamily: fonts.displayBold, fontSize: 44, color: colors.text },
  phoneHead: { paddingHorizontal: spacing.xl - 4, paddingTop: spacing.xl, gap: spacing.lg },
  phoneTagline: { fontFamily: fonts.displaySemiBold, fontSize: 26, lineHeight: 30, color: colors.text },
  hero: {
    flexShrink: 0,
    backgroundColor: '#1B1F27',
    padding: 40,
    justifyContent: 'space-between',
  },
  heroCompact: { padding: spacing.xl },
  heroTitleCompact: { fontSize: 30, lineHeight: 33 },
  heroText: { gap: spacing.md },
  heroTitle: { fontFamily: fonts.displayBold, fontSize: 44, lineHeight: 46, color: colors.text },
  heroTitleDesktop: { fontSize: 56, lineHeight: 58 },
  heroMore: { fontFamily: fonts.body, fontSize: 18, color: '#E3E3E3', maxWidth: 480 },
  formPane: { minWidth: 0 },
  formPanePhone: { padding: spacing.xl - 4, paddingBottom: spacing.xxl },
  formPaneWide: { paddingHorizontal: 56, paddingVertical: spacing.xxl },
  form: { gap: spacing.md + 2, width: '100%' },
  formTitle: { fontFamily: fonts.displayBold, fontSize: 40, color: colors.text },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.xs },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.line },
  messageRow: { flexDirection: 'row', alignItems: 'center', minHeight: 40, gap: spacing.md },
  message: { minWidth: 0, minHeight: 20, fontFamily: fonts.bodySemiBold, fontSize: textSize.body, lineHeight: 20, color: '#FFA35C' },
  messageInRow: { flex: 1 },
  // The address on Check your email: bigger than the words around it, and it wraps instead of being cut (GYM-317).
  checkEmailAddress: { fontFamily: fonts.bodyBold, fontSize: textSize.body + 2, lineHeight: 24, color: colors.text },
  messageNote: { color: colors.textMuted },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
});
