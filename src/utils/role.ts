export const role = {
    super_admin: "super_admin",
    branch_manager: " branch_manager",
    company_owner: "company_owner",
    collaborator: "collaborator",
    inspector: "inspector",
    branch: "branch",
} as const;

export type TRole = keyof typeof role

export const roleValues = [...Object.values(role)] as TRole[];

