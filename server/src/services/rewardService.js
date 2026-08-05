const ACTION_REWARDS = {
  analyze: 10,
  humanize: 15
};

export function getRewardForAction(action) {
  return {
    action,
    points: ACTION_REWARDS[action] || 0
  };
}
