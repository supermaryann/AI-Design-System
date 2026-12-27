import type { TextVariant } from '@ds/core';
import { Badge, Icon, ProgressBar, Skeleton, Spinner, Text } from '@ds/ui';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { ScopedTheme } from 'uniwind';

// Every component and variant, for checking on iOS and Android. On web, Storybook shows more.

const statuses = ['info', 'success', 'warning', 'danger'] as const;
const variants: TextVariant[] = ['heading.lg', 'heading.md', 'heading.sm', 'body.lg', 'body.md', 'body.sm', 'label.md', 'label.sm', 'label.xs'];

export function ComponentPage() {
  return (
    <ScrollView className="flex-1 bg-neutral" contentContainerClassName="medium:flex-row">
      <ScopedTheme theme="light">
        <Samples name="Light" />
      </ScopedTheme>
      <ScopedTheme theme="dark">
        <Samples name="Dark" />
      </ScopedTheme>
    </ScrollView>
  );
}

function Samples({ name }: { name: string }) {
  return (
    <View className="gap-lg bg-neutral px-page-gutter py-page-section medium:flex-1">
      <Text variant="heading.lg" headingLevel={1}>
        {name}
      </Text>
      <Group title="Text">
        {variants.map((variant) => (
          <Text key={variant} variant={variant}>
            {variant}
          </Text>
        ))}
        <Text variant="code.md" selectable>
          TXN-4821-0093-77F
        </Text>
        <Text>
          Transfer <Text intent="danger">failed</Text>, <Text emphasis="subtle">try again soon</Text>
        </Text>
        <View className="items-start">
          <Text tabularNumbers>$1,111.11</Text>
          <Text tabularNumbers>$8,888.88</Text>
        </View>
      </Group>
      <Group title="Icon">
        <View className="flex-row flex-wrap gap-md">
          {statuses.map((status) => (
            <View key={status} className="flex-row items-center gap-sm">
              <Icon name={status} intent={status} size="sm" />
              <Icon name={status} intent={status} />
              <Icon name={status} intent={status} size="lg" label={status} />
            </View>
          ))}
        </View>
      </Group>
      <Group title="Badge">
        <View className="flex-row flex-wrap gap-sm">
          <Badge>Draft</Badge>
          <Badge intent="info">In review</Badge>
          <Badge intent="success">Verified</Badge>
          <Badge intent="warning">Expires soon</Badge>
          <Badge intent="danger">Blocked</Badge>
        </View>
      </Group>
      <Group title="Spinner">
        <View className="flex-row items-center gap-md">
          <Spinner label="Loading accounts" />
          <Spinner label="Loading accounts" size="lg" />
          <View className="rounded-md bg-action-strong p-inset-sm">
            <Spinner label="Saving" intent="action" emphasis="strong" />
          </View>
        </View>
      </Group>
      <Group title="ProgressBar">
        <ProgressBar label="Uploading documents" value={60} />
        <ProgressBar label="Setting up your account" value={2} max={5} valueText="Step 2 of 5" />
        <ProgressBar label="Not started" value={0} />
        <ProgressBar label="Done" value={100} />
      </Group>
      <Group title="Skeleton">
        <Text emphasis="subtle">Loading accounts</Text>
        <Skeleton.Text variant="heading.sm" className="w-1/2" />
        <Skeleton.Text lines={3} />
        <Skeleton.Block className="aspect-video" />
      </Group>
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-md border-t-stroke-default border-neutral-subtle pt-inset-lg">
      <Text variant="heading.sm" headingLevel={2}>
        {title}
      </Text>
      {children}
    </View>
  );
}
