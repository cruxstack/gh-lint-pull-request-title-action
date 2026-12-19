import { runAction } from './lib/actions.js';
import { readConfig } from './config.js';
import { checkTitle } from './title.js';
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
