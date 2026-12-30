// Optional game rules. Extra progress in g.vars is included in checkpoints.
Kit.hooks = {
  kill(g, enemy) {
    if (enemy.def.boss && !enemy.def.onDefeat && Kit.unlocked(g))
      Kit.say(g, enemy.def.name + " побеждён. Выход открыт.");
  }
};
