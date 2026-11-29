import { actor } from "rivetkit";

const counter = actor({
  // CreateContext in createState hook
  createState: (c, input: { initial: number }): { count: number } => ({
    count: input.initial,
  }),

  // ActionContext in actions
  actions: {
    increment: (c) => {
      c.state.count += 1;

      return c.state.count;
    },
  },
});
