import EComFileUploader from "@/widgets/forms/EComFileUploader";
import EComForm from "@/widgets/forms/EComForm";
import FormInput from "@/widgets/forms/FormInput";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCreateBrandMutation } from "@/redux/api/brandApi";
import { modifyPayload } from "@/utils/modifyPayload";
import { FieldValues } from "react-hook-form";
import { toast } from "sonner";

type TProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const capitalizeFirstLetter = (value: string) => {
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const BrandModal = ({ open, setOpen }: TProps) => {
  const [createBrand] = useCreateBrandMutation();
  const handleFormSubmit = async (values: FieldValues) => {
    // Capitalize the first letter of the 'name' field
    if (values.name) {
      values.name = capitalizeFirstLetter(values.name);
    }

    if (!values.file) {
      toast.error("Please upload a file.");
      return;
    }

    const data = modifyPayload(values);

    try {
      const res = await createBrand(data).unwrap();

      // Check for success in various possible response structures

      const hasId = res?.id || res?.data?.id;
      const isSuccess = hasId || res?.success || res?.data?.success;

      if (isSuccess) {
        toast.success("Brand created successfully!!");
        setOpen(false);
      } else {
        toast.error("Unexpected server response. Check console for details.");
      }
    } catch (err) {
      toast.error((err as any)?.error?.message || "Failed to create brand.");
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Create A New Brand
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <EComForm onSubmit={handleFormSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FormInput name="name" label="Name" />
              </div>
              <div>
                <EComFileUploader name="file" label="Upload Logo" />
              </div>
            </div>
            <Button type="submit" className="mt-4 w-full">
              Create
            </Button>
          </EComForm>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BrandModal;
