import { useState, useCallback } from "react";

// USE MODAL HOOK
/**
 * useModal - Basic modal state management
 *
 * @param {boolean} initialState - Initial open state (default: false)
 * @returns {object} - Modal state and controls
 *
 * @example
 * const createModal = useModal();
 * const editModal = useModal();
 *
 * // Open modal
 * createModal.open();
 *
 * // Open with data
 * editModal.open(userData);
 *
 * // In component
 * <FormModal isOpen={createModal.isOpen} onClose={createModal.close} />
 * <FormModal isOpen={editModal.isOpen} onClose={editModal.close} data={editModal.data} />
 */
export function useModal(initialState = false) {
  const [isOpen, setIsOpen] = useState(initialState);
  const [data, setData] = useState(null);

  const open = useCallback((modalData = null) => {
    setData(modalData);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    // Delay clearing data for animation
    setTimeout(() => setData(null), 200);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return {
    isOpen,
    data,
    open,
    close,
    toggle,
    setData,
  };
}

// USE CONFIRM MODAL HOOK
/**
 * useConfirmModal - Confirmation modal with async support
 *
 * @returns {object} - Modal state, controls, and confirm handler
 *
 * @example
 * const deleteModal = useConfirmModal();
 *
 * // Trigger delete
 * const handleDeleteClick = (user) => {
 *   deleteModal.open(user, async () => {
 *     await deleteUser(user.id);
 *     refetchUsers();
 *   });
 * };
 *
 * // In component
 * <ConfirmModal
 *   isOpen={deleteModal.isOpen}
 *   onClose={deleteModal.close}
 *   onConfirm={deleteModal.confirm}
 *   isLoading={deleteModal.isLoading}
 *   {...DELETE_MESSAGES.USER}
 * />
 */
export function useConfirmModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState(null);
  const [onConfirmCallback, setOnConfirmCallback] = useState(null);

  const open = useCallback((modalData = null, confirmCallback = null) => {
    setData(modalData);
    setOnConfirmCallback(() => confirmCallback);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    if (!isLoading) {
      setIsOpen(false);
      setTimeout(() => {
        setData(null);
        setOnConfirmCallback(null);
      }, 200);
    }
  }, [isLoading]);

  const confirm = useCallback(async () => {
    if (onConfirmCallback) {
      setIsLoading(true);
      try {
        await onConfirmCallback(data);
        setIsOpen(false);
        setTimeout(() => {
          setData(null);
          setOnConfirmCallback(null);
        }, 200);
      } catch (error) {
        console.error("Confirm action failed:", error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    }
  }, [onConfirmCallback, data]);

  return {
    isOpen,
    isLoading,
    data,
    open,
    close,
    confirm,
  };
}


// USE MODAL GROUP HOOK
/**
 * useModalGroup - Manage multiple modals for CRUD operations
 *
 * @returns {object} - All modal states and controls
 *
 * @example
 * const modals = useModalGroup();
 *
 * // Open different modals
 * <Button onClick={() => modals.create.open()}>Create</Button>
 * <Button onClick={() => modals.view.open(user)}>View</Button>
 * <Button onClick={() => modals.edit.open(user)}>Edit</Button>
 * <Button onClick={() => modals.delete.open(user, handleDelete)}>Delete</Button>
 *
 * // Render modals
 * <FormModal isOpen={modals.create.isOpen} ... />
 * <ViewModal isOpen={modals.view.isOpen} ... />
 * <FormModal isOpen={modals.edit.isOpen} ... />
 * <ConfirmModal isOpen={modals.delete.isOpen} ... />
 */
export function useModalGroup() {
  const create = useModal();
  const edit = useModal();
  const view = useModal();
  const deleteConfirm = useConfirmModal();

  const closeAll = useCallback(() => {
    create.close();
    edit.close();
    view.close();
    deleteConfirm.close();
  }, [create, edit, view, deleteConfirm]);

  return {
    create,
    edit,
    view,
    delete: deleteConfirm,
    closeAll,
  };
}

export default useModal;
