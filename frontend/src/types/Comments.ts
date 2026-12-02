export interface Comment {
    id: string,
    Author: string,
    CommentBody: string,
    Rating: number | null,
    User?: {
        id: string,
        UserName: string
    }
}

export interface CommentInput {
    rating: number | null,
    commentText: string
}