import Handlebars from "handlebars";
import { logger } from "../utils/logger";

/**
 * Simple template engine wrapper using Handlebars.
 */
export const templateEngine = {
    /**
     * Renders a template with provided data.
     */
    render: (template: string, data: any): string => {
        try {
            const compiled = Handlebars.compile(template);
            return compiled(data);
        } catch (e) {
            logger.error(`Template rendering failed: ${e}`);
            return "";
        }
    }
};

// Register some useful helpers
Handlebars.registerHelper('getBasename', (path: string) => {
    return path.split('/').pop()?.split('.').shift() || path;
});

Handlebars.registerHelper('isExternal', (dep: any) => {
    return dep.isExternal;
});
