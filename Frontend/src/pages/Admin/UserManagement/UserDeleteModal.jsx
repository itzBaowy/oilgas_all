import React from "react";
import Modal from "@/components/ui/Modal"; 
import { Button } from "@/components/ui/button";
import Spinner from "@/components/common/Spinner"; 
import { AlertTriangle } from "lucide-react";

const UserDeleteModal = ({ isOpen, onClose, user, onConfirm, isPending }) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Delete User"
    >
      <div className="p-4 text-slate-300 flex flex-col gap-4">
        
        <div className="flex items-start gap-3 bg-red-500/10 p-4 rounded border border-red-500/20">
          <AlertTriangle size={24} className="text-red-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-red-500 mb-1">Warning</h4>
            <p className="text-sm text-red-400/90">
              Are you sure you want to delete this user? This action cannot be undone and will remove all associated records.
            </p>
          </div>
        </div>

        <div className="p-4 bg-slate-800 rounded border border-slate-700 text-sm">
          <div className="flex justify-between mb-2">
            <span className="text-slate-400">Name:</span>
            <span className="text-slate-200 font-medium">{user?.fullName}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-slate-400">Email:</span>
            <span className="text-slate-200 font-medium">{user?.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Role:</span>
            <span className="text-blue-400 font-medium">{user?.roleName || user?.role?.name}</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-700">
          <Button 
            variant="outline" 
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          
          <Button 
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
            className="min-w-[120px]"
          >
            {isPending ? (
              <div className="flex items-center gap-2">
                <Spinner size="sm" /> Deleting...
              </div>
            ) : "Delete User"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default UserDeleteModal;