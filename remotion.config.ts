import {Config} from '@remotion/cli/config';

// Renders run headless; the stock chrome-headless-shell is the only browser
// that works on the sandbox VM. Pass --browser-executable on the CLI instead
// of hard-coding a path here (the GitHub runner uses its own Chrome).
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
