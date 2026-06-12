import { cn } from '@/lib/utils/utility';
import {
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
} from 'react-aria-components';

interface TorusDialogClassNames {
  modalOverlayClassName?: string;
  modalClassName?: string;
  dialogClassName?: string;
}

interface TorusDialogProps {
  triggerElement?: React.ReactNode;
  children:
    | React.ReactNode
    | ((props: { close: () => void }) => React.ReactNode);
  classNames?: TorusDialogClassNames;
  isDismissable?: boolean;
  dialogbackground?: string;
  open?: boolean;
  setOpen?: (isOpen: boolean) => void;
}

export default function TorusDialog({
  triggerElement,
  children,
  classNames,
  isDismissable = true,
  dialogbackground,
  open,
  setOpen,
}: TorusDialogProps) {
  return (
    <DialogTrigger isOpen={open} onOpenChange={setOpen}>
      {triggerElement && triggerElement}

      <ModalOverlay
        isDismissable={isDismissable}
        className={cn(
          'fixed left-0 top-0 z-[100] flex h-screen w-screen items-center justify-center',
          classNames?.modalOverlayClassName ?? "" ,
        )}
      >
        <Modal
          className={cn(
            'tours-selected:border-transparent  border-transparent outline-transparent  torus-focus:border-none torus-focus:outline-none torus-focus:ring-0 torus-selected:outline-none',
            classNames?.modalClassName ?? "",
          )}
        >
          <Dialog
            className={cn(
              'focus:border-none focus:outline-none  focus:ring-0',
              classNames?.dialogClassName ?? "",
            )}
            style={{
              backgroundColor: dialogbackground ? dialogbackground : '',
            }}
          >
            {({ close }) => (
              <>
                {typeof children === 'function'
                  ? children({ close })
                  : children}
              </>
            )}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}
