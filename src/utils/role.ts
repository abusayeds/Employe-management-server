export const role = {
    super_admin: "super_admin",
    employee: "employee",
    company_owner: "company_owner",
    collaborator: "collaborator",
    inspector: "inspector",
    branch: "branch",
} as const;

export type TRole = keyof typeof role

export const roleValues = [...Object.values(role)] as TRole[];

