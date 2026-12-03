// Placeholder comments for markup only. Replace with the comments API later.

/**
 * The material details page shows real materials, so what has no endpoint yet (comments, and editing or deleting
 * a material) appears there only in `npm run dev`: in production it would look like it worked. Remove this flag
 * once the endpoints are connected.
 */
export const SHOW_DETAILS_MOCKS = import.meta.env.DEV

export type Comment = {
  id: number
  author: { id: string; firstName: string; lastName: string; email: string; avatar?: string }
  content: string
  createdAt: string
}

export const MOCK_COMMENTS: Comment[] = [
  {
    id: 2,
    author: { id: 'n.mamulashvili-20251103', firstName: 'ნინო', lastName: 'მამულაშვილი', email: 'n.mamulashvili@sangu.edu.ge' },
    content: 'ძალიან დამეხმარა მეორე ქვიზისთვის, მადლობა!',
    createdAt: '2026-02-14T16:20:00+04:00',
  },
  {
    id: 1,
    author: { id: 'd.khutsishvili-20250917', firstName: 'დავით', lastName: 'ხუციშვილი', email: 'd.khutsishvili@sangu.edu.ge' },
    content: 'მაგალითები პირდაპირ ლაბორატორიულში გამოვიყენე.',
    createdAt: '2026-02-13T11:05:00+04:00',
  },
]
