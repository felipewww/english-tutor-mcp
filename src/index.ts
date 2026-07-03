#!/usr/bin/env node
import "./infra/config.js"
import {ServerMcp} from "#infra/server.mcp.js";

async function boot() {
    await ServerMcp()
}

boot()
    .then(() => {
        console.log('started!')
    })
    .catch(console.error)
