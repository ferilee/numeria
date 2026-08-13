import { appBasePath } from "@agent-native/core/client/api-path";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

const basePath = appBasePath();
const context = (window as Window & { __reactRouterContext?: { basename?: string } }).__reactRouterContext;
if (context) context.basename = basePath && location.pathname.startsWith(basePath) ? basePath : "";
hydrateRoot(document, <HydratedRouter />);
