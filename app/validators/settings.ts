import vine from "@vinejs/vine";

const settingsValidator = vine.compile(
  vine.object({
    siteTitle: vine.string().trim().minLength(1),
    siteTagline: vine.string().trim().minLength(1),
    githubUsername: vine.string().trim().minLength(1),
  }),
);

export default settingsValidator;
