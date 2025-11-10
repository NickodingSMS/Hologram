import {
  ActionHash,
  AppBundleSource,
  fakeActionHash,
  fakeAgentPubKey,
  fakeDnaHash,
  fakeEntryHash,
  hashFrom32AndType,
  NewEntryAction,
  Record,
} from "@holochain/client";
import { CallableCell } from "@holochain/tryorama";

export async function samplePost(cell: CallableCell, partialPost = {}) {
  return {
    ...{
      title: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    },
    ...partialPost,
  };
}

export async function createPost(cell: CallableCell, post = undefined): Promise<Record> {
  return cell.callZome({
    zome_name: "hologram",
    fn_name: "create_post",
    payload: post || await samplePost(cell),
  });
}
