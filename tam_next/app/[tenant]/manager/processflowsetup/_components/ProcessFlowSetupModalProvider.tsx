"use client";

import { TabKey } from "./ProcessFlowTableColumns";
import InterfaceModal from "./modals/InterfaceModal";
import HandlerModal from "./modals/HandlerModal";
import ProcessModal from "./modals/ProcessModal";
import FlowModal from "./modals/FlowModal";
import StepModal from "./modals/StepModal";

interface ProcessFlowModalProps {
    tab: TabKey;
    isOpen: boolean;
    onClose: () => void;
    editData?: any;
}

export default function ProcessFlowModal({ tab, isOpen, onClose, editData }: ProcessFlowModalProps) {
    if (tab === "PFS Check") return null;

    switch (tab) {
        case "Interface":
            return <InterfaceModal isOpen={isOpen} onClose={onClose} editData={editData} />;
        case "Handler":
            return <HandlerModal isOpen={isOpen} onClose={onClose} editData={editData} />;
        case "Process":
            return <ProcessModal isOpen={isOpen} onClose={onClose} editData={editData} />;
        case "Flow":
            return <FlowModal isOpen={isOpen} onClose={onClose} editData={editData} />;
        case "Step":
            return <StepModal isOpen={isOpen} onClose={onClose} editData={editData} />;
        default:
            return null;
    }
}
