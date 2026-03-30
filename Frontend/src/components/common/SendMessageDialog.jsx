import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "../ui/textarea";
import { useState } from "react";
import { useGetListUsers } from "@/hooks/SystemHooks/useGetListUsers";
import { XCircle } from "lucide-react";
import { SelectTypeOfNotification } from "./SelectTypeOfNotification";
import { useSendNotification } from "@/hooks/SystemHooks/useSendNotification";
import { toast } from "sonner";
import { useNotification } from "./NotificationStack";
import { formatFullDateTime } from "@/utils/FormatFullDateTime";

export function SendMessageDialog({ open, back, closeDialog }) {
  const { showError } = useNotification();
  const [email, setEmail] = useState("");
  const [type, setType] = useState(null);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);
  const { data: users = [] } = useGetListUsers({
    pageSize: 10,
    email: email.trim(),
  });
  const { mutate: sendNotification } = useSendNotification();

  const handleInputEmail = (e) => {
    const value = e.target.value;
    setEmail(value);
  };

  const handleSendNotification = (e) => {
    e.preventDefault();

    if (user && title && message && type) {
      sendNotification(
        {
          email: user.email,
          title: title,
          message: message,
          type: type,
          category: "USER",
          relatedId: "string",
          link: "string",
        },
        {
          onSuccess: () => {
            toast.info("Notification is sent", {
              description: formatFullDateTime(new Date().toISOString()),
              action: {
                label: "View",
              },
            });
          },
          onError: (error) =>
            showError("Send Notification Failed", error.message),
        },
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={closeDialog} className="relative">
      <DialogContent
        className="sm:max-w-sm"
        classOverlay="fixed inset-0 z-50 bg-black/20 backdrop-blur-md"
      >
        <form className="flex flex-col gap-5" onSubmit={handleSendNotification}>
          <DialogHeader>
            <DialogTitle>Send Notification</DialogTitle>
            <DialogDescription>
              Please fill all below information for sending notification
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="gap-3">
            <Field className="relative">
              <Label htmlFor="name-1">Receiver</Label>

              {user ? (
                <UserTag user={user} setUser={setUser} setEmail={setEmail} />
              ) : (
                <Input
                  id="name-1"
                  name="name"
                  defaultValue=""
                  onChange={(e) => handleInputEmail(e)}
                  placeholder="Receiver Email"
                />
              )}
              {!user && email.length > 0 && (
                <UsersDropdown users={users.items} setUser={setUser} />
              )}
            </Field>
            <Field>
              <Label htmlFor="username-1">Title</Label>
              <Input
                id="username-1"
                name="username"
                defaultValue=""
                placeholder="Notification Title"
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            <Field>
              <Label htmlFor="username-1">Message</Label>
              <Textarea
                placeholder="Type your message here."
                onChange={(e) => setMessage(e.target.value)}
              />
            </Field>
            <SelectTypeOfNotification setType={setType} />
          </FieldGroup>
          <DialogFooter className="flex sm:justify-between items-center">
            <DialogClose asChild>
              <Button variant="outline" onClick={back}>
                Back
              </Button>
            </DialogClose>
            <Button type="submit">Send</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const UsersDropdown = ({ users, setUser }) => {
  if (!users || users.length === 0) return null;

  return (
    <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto">
      {users.map((user, idx) => (
        <div
          key={idx}
          className="flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-gray-100 transition-colors duration-150"
          onClick={() => setUser(user)}
        >
          <img
            src={user.avatar}
            alt={user.fullName}
            className="w-8 h-8 rounded-full object-cover"
          />

          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-800">
              {user.fullName}
            </span>
            <span className="text-xs text-gray-500">{user.email}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

const UserTag = ({ user, setUser, setEmail }) => {
  return (
    <div className="relative flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-gray-100 transition-colors duration-150 border rounded-[10px] ">
      <img
        src={user.avatar}
        alt={user.fullName}
        className="w-7 h-7 rounded-full object-cover"
      />

      <div className="flex flex-col">
        <span className="text-sm font-medium text-gray-800">
          {user.fullName}
        </span>
        <span className="text-xs text-gray-500">{user.email}</span>
      </div>
      <XCircle
        className="absolute right-0.5 top-0.5 text-gray-300 hover:text-red-500"
        size={20}
        onClick={() => {
          setUser(null);
          setEmail("");
        }}
      />
    </div>
  );
};
