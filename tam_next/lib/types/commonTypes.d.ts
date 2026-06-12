export type CodeName = {
  code: string;
  name: string;
};

export type CodeNameAndOtherProps = CodeName & Record<string, string>;

export type controlCenterMenu =
  | "tenant"
  | "profile"
  | "config"
  | "acc"
  | "notify"
  | "appearance"
  | "resource"
  | "role"
  | "user";

export type NotificationCategories =
  | "appGroups"
  | "applications"
  | "artifacts"
  | "organizationMatrix"
  | "accessTemplate"
  | "accessProfile";

export type NotificationActions = {
  creating?: boolean;
  renaming?: boolean;
  deleting?: boolean;
  addingOrg?: boolean;
  updatingOrg?: boolean;
  deletingOrg?: boolean;
  addingUserRole?: boolean;
  addingProduct?: boolean;
};

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export interface PageProps {
  params: Params;
  searchParams: SearchParams;
}


export interface Permission {
  [key: string]: {
    view: boolean;
    edit: boolean;
  }
}