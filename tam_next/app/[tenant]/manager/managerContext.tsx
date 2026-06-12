"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { Key } from "@react-types/shared";
import { SidebarSection } from "./_components/managersidebar.config";

type editApprovalType = {
    approval_id: string,
    modified_data: any,
    original_data: any,
    operation_type: string,
    recordId: string | null
}

type ManagerContextType = {
    activeTab: string | null;
    setActiveTab: (tab: string | null) => void;

    approvalList: any[];
    setApprovalList: (data: any[]) => void;

    selectedApproval: Key[];
    setSelectedApproval: (data: Key[]) => void;


    selectedusers: Key[];
    setSelectedUsers: (data: Key[]) => void;

    selectedKey: Key[];
    setSelectedKey: (data: Key[]) => void;

    selectedType: Key[];
    setSelectedType: (data: Key[]) => void;

    approvalData: any[];
    setApprovalData: (data: any[]) => void;

    releaseData: any[];
    setReleaseData: (data: any[]) => void;

    editApproval: editApprovalType;
    setEditApproval: (data: editApprovalType) => void;

    editMail: string;
    setEditMail: (data: string) => void;

    editDeploy: any;
    setEditDeploy: (data: any) => void;

    user: any;
    setUser: (data: any) => void;

    userRole: any;
    setUserRole: (data: any) => void;

    userLoginId: any;
    setUserLoginId: (data: any) => void;

    newTemplate: boolean;
    setNewTemplate: (data: boolean) => void;

    sidebarTabs: SidebarSection;
    setSidebarTabs: (tabs: SidebarSection) => void;

    searchTerm: string;
    setSearchTerm: (data: string) => void;

    isOpen: boolean;
    setIsOpen: (data: boolean) => void;

    isDeleteOpen: boolean;
    setIsDeleteOpen: (data: boolean) => void;

    isEdit: boolean;
    setIsEdit: (data: boolean) => void;

    selectedUser: any;
    setSelectedUser: (data: any) => void;

    selectedApplicationTenantDetail: any
    setSelectedApplicationTenantDetail: (data: any) => void

};

const ManagerContext = createContext<ManagerContextType | undefined>(undefined);

export function ManagerProvider({ children }: { children: ReactNode }) {
    const [activeTab, setActiveTab] = useState<string | null>(null);
    const [approvalList, setApprovalList] = useState<any[]>([]);
    const [editMail, setEditMail] = useState<string>('');
    const [selectedApproval, setSelectedApproval] = useState<any>(null);
    const [selectedKey, setSelectedKey] = useState<any>(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
    const [selectedusers, setSelectedUsers] =useState<any>(null);
    const [selectedType, setSelectedType] = useState<any>(null);
    const [approvalData, setApprovalData] = useState<any[]>([]);
    const [releaseData, setReleaseData] = useState<any[]>([]);
    const [user, setUser] = useState<any>(null);
    const [userRole, setUserRole] = useState<any>(null);
    const [userLoginId, setUserLoginId] = useState<any>(null);
    const [newTemplate, setNewTemplate] = useState<boolean>(false);
    const [sidebarTabs, setSidebarTabs] = useState<SidebarSection>({
        configuration: [],
        monitoring: []
    });
    const [searchTerm, setSearchTerm] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedApplicationTenantDetail, setSelectedApplicationTenantDetail] = useState<any>();

    const [editApproval, setEditApproval] = useState<editApprovalType>({
        approval_id: '',
        modified_data: null,
        original_data: null,
        operation_type: '',
        recordId: null
    });
    const [editDeploy, setEditDeploy] = useState<any>(null);

    return (
        <ManagerContext.Provider
            value={{
                activeTab,
                setActiveTab,

                approvalList,
                setApprovalList,

                selectedApproval,
                setSelectedApproval,

                approvalData,
                setApprovalData,

                releaseData,
                setReleaseData,

                selectedKey,
                setSelectedKey,

                selectedType,
                setSelectedType,

                editApproval,
                setEditApproval,

                editMail,
                setEditMail,

                editDeploy,
                setEditDeploy,

                user,
                setUser,

                userRole,
                setUserRole,

                userLoginId,
                setUserLoginId,

                newTemplate,
                setNewTemplate,

                sidebarTabs,
                setSidebarTabs,

                searchTerm,
                setSearchTerm,

                isOpen,
                setIsOpen,

                isEdit,
                setIsEdit,

                isDeleteOpen,
                setIsDeleteOpen,

                selectedusers,
                setSelectedUsers,

                selectedUser,
                setSelectedUser,

                selectedApplicationTenantDetail,
                setSelectedApplicationTenantDetail
                
            }}
        >
            {children}
        </ManagerContext.Provider>
    );
}

export function useManager() {
    const context = useContext(ManagerContext);

    if (!context) {
        throw new Error("useManager must be used inside ManagerProvider");
    }

    return context;
}