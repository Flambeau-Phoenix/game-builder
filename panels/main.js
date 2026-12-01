import { connect } from "@ohmygame/plugin-ui";
const host = await connect();
host.on("open", ({ state }) => { if (state) console.log(state); });