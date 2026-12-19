import { runAction } from './lib/actions.ts';
import { readConfig } from './config.ts';
import { checkTitle } from './title.ts';

await runAction(async (rt) => {
  const { title, rules } = readConfig(rt.inputs);
  const parsed = checkTitle(title, rules);
  rt.log.info(`Title '${title}' follows Conventional Commits`);
  return {
    'title-type': parsed.type,
    'title-scope': parsed.scope,
    'title-breaking': parsed.breaking,
    'title-subject': parsed.subject,
  };
});
