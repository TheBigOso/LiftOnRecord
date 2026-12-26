/**
 * Recent tickets (GYM-77 function 7) and Who has developer status (GYM-77 functions 8 and 9, GYM-185).
 * Only the owner sees Remove and Give. Another developer sees the names only.
 * Stand-in: these lists are local. The server enforces who may give and remove (GYM-43.1, GYM-77.9).
 */

import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';

import { Section, SmallButton } from './parts';
import { type TicketStatus } from './stand-in';
import { giveDeveloper, removeDeveloper, toggleFriends, useDeveloperPanel } from './store';

const statusColor: Record<TicketStatus, string> = {
  Open: colors.accent,
  'In progress': colors.text,
  Done: colors.textMuted,
};

export function RecentTickets() {
  const { tickets } = useDeveloperPanel();
  return (
    <Section title="Recent tickets" testID="dev-recent">
      <View role="list" style={styles.list}>
        {tickets.map((ticket) => (
          <View
            key={ticket.number}
            role="listitem"
            accessibilityLabel={`${ticket.number}, ${ticket.title}, ${ticket.status}`}
            style={styles.ticket}
            testID={`dev-ticket-${ticket.number}`}>
            <Text style={styles.number}>{ticket.number}</Text>
            <Text style={[type.body, styles.grow]} numberOfLines={2}>
              {ticket.title}
            </Text>
            <Text style={[styles.status, { color: statusColor[ticket.status] }]}>{ticket.status}</Text>
          </View>
        ))}
      </View>
    </Section>
  );
}

export function DeveloperList() {
  const { developers, friends, friendsOpen, ownerView } = useDeveloperPanel();
  return (
    <Section title="Who has developer status" testID="dev-people">
      {ownerView ? (
        <Text style={type.small}>
          Friends you add can open this panel and send tickets and suggestions. The owner cannot be removed.
        </Text>
      ) : null}
      <View role="list" style={styles.list}>
        {developers.map((person) => (
          <View key={person.name} role="listitem" style={styles.person} testID={`dev-person-${person.name}`}>
            <View style={styles.grow}>
              <Text style={type.bodyBold} numberOfLines={1}>
                {person.name}
              </Text>
              <Text style={type.small}>
                {person.owner ? 'Owner' : 'Developer'}
                {person.ticketsSent === undefined
                  ? ''
                  : `, ${person.ticketsSent} ${person.ticketsSent === 1 ? 'ticket' : 'tickets'} sent`}
              </Text>
            </View>
            {ownerView && !person.owner ? (
              <SmallButton
                label="Remove"
                accessibilityLabel={`Remove developer status from ${person.name}`}
                testID={`dev-remove-${person.name}`}
                onPress={() => removeDeveloper(person.name)}
              />
            ) : null}
          </View>
        ))}
      </View>
      {ownerView ? (
        <View style={styles.give}>
          <SmallButton
            label="Give developer status to a friend"
            expanded={friendsOpen}
            testID="dev-give"
            onPress={toggleFriends}
          />
          {friendsOpen ? (
            friends.length === 0 ? (
              <Text style={type.small} testID="dev-friends-empty">
                Every friend already has developer status.
              </Text>
            ) : (
              <View style={styles.friends} testID="dev-friends">
                {friends.map((name) => (
                  <SmallButton
                    key={name}
                    label={name}
                    accessibilityLabel={`Give developer status to ${name}`}
                    testID={`dev-friend-${name}`}
                    onPress={() => giveDeveloper(name)}
                  />
                ))}
              </View>
            )
          ) : null}
        </View>
      ) : null}
    </Section>
  );
}

/** Server builds: what the AI coach cost over the last 30 days (GET /v1/dev/costs). */
export function CoachCosts() {
  const { costs } = useDeveloperPanel();
  if (!costs) return null;
  const messages = costs.days.reduce((sum, day) => sum + day.messages, 0);
  return (
    <Section title="AI coach cost" testID="dev-costs">
      <Text style={type.bodyBold} testID="dev-costs-total">
        {`$${(costs.total_cents / 100).toFixed(2)} in the last 30 days`}
      </Text>
      <Text style={type.small}>{messages === 1 ? '1 coach message' : `${messages} coach messages`}</Text>
    </Section>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.xs },
  grow: { flex: 1, minWidth: 0 },
  ticket: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  number: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.accent, minWidth: 68 },
  status: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body },
  person: {
    minHeight: touchTarget + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  give: { gap: spacing.sm, alignItems: 'flex-start' },
  friends: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
