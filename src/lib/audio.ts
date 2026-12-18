/** The audio type and spec badges come from the product's name, so anything the admin adds is sorted too. */
export const AUDIO_KINDS = ["Earbuds", "Speakers", "Home Theatre"] as const;
export type AudioKind = (typeof AUDIO_KINDS)[number];

export const audioKind = (name: string): AudioKind =>
  /\bsound ?bar|\bhome theat(re|er)|\bsurround\b/i.test(name) ? "Home Theatre" : /\bspeakers?\b|\btower\b/i.test(name) ? "Speakers" : "Earbuds";

/** At most two badges, such as "5.1 Surround" and "360W". Only what the name says is shown. */
export function audioSpecs(name: string): string[] {
  const channels = name.match(/(?<![\d.])([2579]\.[12])(?![\d.])/), watts = name.match(/\b(\d+) ?W\b/), bluetooth = name.match(/\bBluetooth (\d\.\d)\b/i);
  return [
    channels && `${channels[1]} ${Number(channels[1]) > 5 ? "Surround" : "Channel"}`,
    watts && `${watts[1]}W${/\bbass\b/i.test(name) ? " Bass" : ""}`,
    bluetooth && `BT ${bluetooth[1]}`,
    /noise cancel/i.test(name) && "Noise Cancelling",
  ].filter((s): s is string => Boolean(s)).slice(0, 2);
}
