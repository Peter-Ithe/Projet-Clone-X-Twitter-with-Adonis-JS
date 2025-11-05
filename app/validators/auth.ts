import vine from '@vinejs/vine'

export const registerValidator = vine.compile(
    vine.object({
        email: vine
            .string()
            .trim()
            .toLowerCase()
            .email()
            .unique(async (db, value) => {
                const users = await db.from('users').where('username', value).first()
                return !users
            }),
        username: vine
            .string()
            .trim()
            .minLength(3)
            .maxLength(50)
            .unique(async (db, value) => {
                const users = await db.from('users').where('email', value).first()
                return !users
            }),
        password: vine.string().minLength(8).maxLength(255),
        bio: vine.string().optional().nullable(),
        avatar_url: vine.file({extnames : ["jpg", "png"], size : "10mb"}).optional().nullable(),
        is_private: vine.boolean().transform((val) => Boolean(val)).optional(),
    }),
)

export const loginValidator = vine.compile(
    vine.object({
        email: vine.string().trim().toLowerCase().email(),
        password: vine.string().minLength(8),
    })
)

export const updateProfileValidator = vine.compile(
  vine.object({
    username: vine.string().trim().minLength(3).maxLength(50),
    bio: vine.string().optional().nullable(),
    avatar_url: vine.file({ extnames: ['jpg', 'png'], size: '10mb' }).optional().nullable(),
  })
)