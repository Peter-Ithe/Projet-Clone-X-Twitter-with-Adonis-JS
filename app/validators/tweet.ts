import vine from '@vinejs/vine'

export const posterTweetValidator = vine.compile(
    vine.object({
        body: vine.string().trim().minLength(1).maxLength(280),
        media_url: vine.file({extnames : ["jpg", "png"], size : "10mb"}).optional().nullable(),
    })
)