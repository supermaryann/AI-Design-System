import { test } from 'node:test';
import parser from '@typescript-eslint/parser';
import { RuleTester } from 'eslint';
import plugin from './eslint-rules.mjs';

RuleTester.describe = (_, run) => run();
RuleTester.it = test;
const tester = new RuleTester({ languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } } });
const run = (rule, { valid, invalid }) =>
  tester.run(rule, plugin.rules[rule], {
    valid,
    invalid: invalid.map(([code, ...ids]) => ({ code, errors: ids.map((messageId) => ({ messageId })) })),
  });

run('known-classes', {
  valid: [
    '<View className="flex-1 w-full w-1/4 gap-md p-0 z-10 bg-neutral medium:flex-row wide:pb-inset-sm" />',
    '<View className={`rounded-md ${on ? "bg-action-strong" : "bg-neutral-subtle"} ${extra}`} />',
    'const boxes = { primary: "bg-action-strong", plain: "bg-neutral border-stroke-default border-neutral" };',
    'const label = "text-only button"; const id = "icon-button"; const s = { boxSizing: "border-box" };',
    'const text = `${count} of ${total} transfers`;',
  ],
  invalid: [
    ['<View className="bg-blue-500" />', 'unknown'],
    ['<View className="p-4 text-lg" />', 'unknown', 'unknown'],
    ['<View className="border" />', 'unknown'],
    ['<View className="medium:p-[13px]" />', 'arbitrary'],
    ['<View className="bg-[#fff]" />', 'arbitrary'],
    ['<View className="bg-(--color-bg-neutral)" />', 'arbitrary'],
    ['<View contentContainerClassName="mt-6" />', 'unknown'],
    ['<View className="bg-action-strong/50" />', 'unknown'],
    ['<View className={on ? "bg-neutral" : "bg-white"} />', 'unknown'],
    ['const boxes = { primary: "bg-indigo-600" };', 'unknown'],
    ['const box = "flex-row p-4";', 'unknown'],
    ['<View className={`bg-${intent}-strong`} />', 'built', 'built'],
  ],
});

run('no-raw-values', {
  valid: [
    '<View style={{ flex: 1, width: "50%", opacity: 0, padding: 0 }} />',
    '<View style={{ width: `${progress}%`, height: tokens["size.icon.md"].value }} />',
    '<Text>#5341C5</Text>',
    '<Link href="#add" />',
    '<View style={{ backgroundColor: "transparent" }} />',
    'const order = { width: 12 };',
  ],
  invalid: [
    ['<View style={{ padding: 12, color: "red" }} />', 'raw', 'raw'],
    ['const brand = "#5341C5";', 'raw'],
    ['const shadow = `0 1px 2px rgba(0, 0, 0, ${alpha})`;', 'raw'],
    ['<View style={[base, on && { marginTop: -8 }]} />', 'raw'],
    ['<Pressable style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })} />', 'raw'],
    ['const box = { borderRadius: 6 }; <View style={box} />;', 'raw'],
    ['const styles = StyleSheet.create({ box: { fontSize: 15 } });', 'raw'],
    ['<Icon color="red" />', 'raw'],
  ],
});

run('no-core-tokens', {
  valid: ['import { tokens } from "@ds/tokens";', 'import "@ds/tokens/theme.css";', 'const text = "Our core values";', 'import { ButtonProps } from "@ds/core";'],
  invalid: [
    ['import { core } from "@ds/tokens/reference";', 'source'],
    ['import colors from "../../packages/tokens/src/core/color.json";', 'source'],
    ['const brand = values["core.color.brand.600"];', 'core'],
    ['const brand = values[`core.color.brand.${step}`];', 'core'],
  ],
});

run('strong-on-strong', {
  valid: [
    '<View className="bg-action-strong"><Text className="fg-action-strong" /></View>',
    '<View className={on ? "bg-action-strong" : "bg-neutral"}><Text className={on ? "fg-action-strong" : "fg-neutral"} /></View>',
    '<View className={box}><Text className="fg-action-strong" /></View>',
    '<View className="bg-neutral">{rows.map((row) => <Text className="fg-action-strong" />)}</View>',
    '<Text className="fg-action-strong" />',
  ],
  invalid: [
    ['<View className="bg-neutral"><Text className="fg-action-strong" /></View>', 'needsFill'],
    ['<View className="bg-danger-strong"><Text className="fg-action-strong" /></View>', 'needsFill'],
    ['<View className="bg-action-strong"><View className="bg-neutral"><Text className="icon-action-strong" /></View></View>', 'needsFill'],
    ['<View className="bg-action-strong"><View><Text className="fg-neutral" /></View></View>', 'needsStrong'],
  ],
});
