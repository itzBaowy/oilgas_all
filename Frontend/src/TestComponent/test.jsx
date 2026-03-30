import { useState } from "react";
import { ConfirmModal } from "@/components/ui/Modal";
import { DELETE_MESSAGES, CONFIRM_MESSAGES } from "../messages/toastConstants";
import { Button } from "@/components/ui/button";
import { useNotification } from "../components/common/NotificationStack";

// Import Equipment Components để test (Updated path - Shared module)
import EquipmentFormModal from "@/pages/Equipment/EquipmentFormModal";
import EquipmentDetailModal from "@/pages/Equipment/EquipmentDetailModal";
import EquipmentDeleteModal from "@/pages/Equipment/EquipmentDeleteModal";

export default function Test() {
  const [modalConfig, setModalConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { showSuccess } = useNotification();
  const [password, setPassword] = useState("");

  // Equipment Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Mock equipment for testing
  const mockEquipment = {
    id: "EQ-001",
    name: "Test Pump",
    type: "Pump",
    serialNumber: "SN-TEST-001",
    manufacturer: "Test Corp",
    location: "Platform Alpha",
    status: "Active",
  };

  const handleConfirm = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsLoading(false);

    if (modalConfig?.theme === "danger") {
      showSuccess(
        "Deleted Successfully",
        `${modalConfig.type} has been deleted.`,
      );
    } else {
      showSuccess("Action Confirmed", `${modalConfig.type} action completed.`);
    }
    setModalConfig(null);
  };

  const handleClose = () => {
    if (!isLoading) {
      setModalConfig(null);
    }
  };

  const openDeleteModal = (type) => {
    const config = DELETE_MESSAGES[type];
    setModalConfig({
      type,
      ...config,
    });
  };

  const openConfirmModal = (type) => {
    const config = CONFIRM_MESSAGES[type];
    setModalConfig({
      type,
      ...config,
    });
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        gap: "30px",
        background: "#0a0e1a",
        padding: "40px",
      }}
    >
      <h2 style={{ color: "white", fontSize: "24px", marginBottom: "20px" }}>
        Test Confirmation Modals
      </h2>

      {/* ============================================================ */}
      {/* EQUIPMENT MODALS TEST */}
      {/* ============================================================ */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          alignItems: "center",
        }}
      >
        <h3 style={{ color: "#3b82f6", fontSize: "18px", marginBottom: "5px" }}>
          🔧 Equipment Management Modals
        </h3>
        <div
          style={{
            display: "flex",
            gap: "15px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <Button
            style={{ background: "#3b82f6", color: "white" }}
            onClick={() => setShowCreateModal(true)}
          >
            Create Equipment
          </Button>
          <Button
            style={{ background: "#8b5cf6", color: "white" }}
            onClick={() => setShowEditModal(true)}
          >
            Edit Equipment
          </Button>
          <Button
            style={{ background: "#06b6d4", color: "white" }}
            onClick={() => setShowDetailModal(true)}
          >
            View Equipment Detail
          </Button>
          <Button
            variant="destructive"
            onClick={() => setShowDeleteModal(true)}
          >
            Delete Equipment
          </Button>
        </div>
      </div>

      {/* Delete Actions - Red Theme */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          alignItems: "center",
        }}
      >
        <h3 style={{ color: "#ef4444", fontSize: "18px", marginBottom: "5px" }}>
          🔴 Delete Actions (Red Theme)
        </h3>
        <div style={{ display: "flex", gap: "15px" }}>
          <Button
            variant="destructive"
            onClick={() => openDeleteModal("WAREHOUSE")}
          >
            Delete Warehouse
          </Button>
          <Button
            variant="destructive"
            onClick={() => openDeleteModal("PRODUCT")}
          >
            Delete Product
          </Button>
          <Button variant="destructive" onClick={() => openDeleteModal("USER")}>
            Delete User
          </Button>
        </div>
      </div>

      {/* Confirm Actions - Green Theme */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          alignItems: "center",
        }}
      >
        <h3 style={{ color: "#10b981", fontSize: "18px", marginBottom: "5px" }}>
          🟢 Confirm Actions (Green Theme)
        </h3>
        <div style={{ display: "flex", gap: "15px" }}>
          <Button
            style={{ background: "#059669", color: "white" }}
            onClick={() => openConfirmModal("SUBMIT_REPORT")}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#047857")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#059669")}
          >
            Submit Report
          </Button>
        </div>
      </div>

      <input onChange={(e) => setPassword(e.target.value)} />

      <PasswordRule password={password} />

      {/* Existing ConfirmModal */}
      {modalConfig && (
        <ConfirmModal
          isOpen={!!modalConfig}
          onClose={handleClose}
          onConfirm={handleConfirm}
          title={modalConfig.title}
          message={modalConfig.message}
          alertTitle={modalConfig.warningTitle}
          confirmText={modalConfig.confirmButton}
          cancelText={modalConfig.cancelButton}
          isLoading={isLoading}
          variant={modalConfig.theme}
        />
      )}

      {/* ============================================================ */}
      {/* EQUIPMENT MODALS */}
      {/* ============================================================ */}

      {/* Create Equipment Modal */}
      <EquipmentFormModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        mode="create"
      />

      {/* Edit Equipment Modal */}
      <EquipmentFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        mode="edit"
        equipment={mockEquipment}
      />

      {/* View Equipment Detail Modal */}
      <EquipmentDetailModal
        isOpen={showDetailModal}
        equipmentId="EQ-001"
        onClose={() => setShowDetailModal(false)}
      />

      {/* Delete Equipment Modal */}
      <EquipmentDeleteModal
        isOpen={showDeleteModal}
        equipment={mockEquipment}
        onClose={() => setShowDeleteModal(false)}
      />
    </div>
  );
}

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PasswordRule from "@/pages/Auth/PasswordRule";

export function DropdownMenuDemo() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Open</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-40" align="start">
        <DropdownMenuGroup>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuItem>
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Billing
            <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Settings
            <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>Team</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Invite users</DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Email</DropdownMenuItem>
                <DropdownMenuItem>Message</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>More...</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
          <DropdownMenuItem>
            New Team
            <DropdownMenuShortcut>⌘+T</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>GitHub</DropdownMenuItem>
          <DropdownMenuItem>Support</DropdownMenuItem>
          <DropdownMenuItem disabled>API</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            Log out
            <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
