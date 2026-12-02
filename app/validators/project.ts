import vine from "@vinejs/vine";

const projectValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(3),
    slug: vine
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/),
    description: vine.string().trim().optional(),
    url: vine.string().trim().optional(),
    repoUrl: vine.string().trim().optional(),
    image: vine.string().trim().optional(),
    tags: vine.string().trim().optional(),
    featured: vine.string().optional(),
    isActive: vine.string().optional(),
    sortOrder: vine.string().optional(),
  }),
);

export default projectValidator;
