import { NewVehicleBase } from "@/classes/NewVehicleBase";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { formikValueSetter } from "@/utils/utils";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import { VEHICLE_FUEL_TYPE_LIST, VEHICLE_MANUFACTURER_LIST, VEHICLE_TYPE_LIST } from "../../../pages/vehicle/data";
import { CUSTOMER_TAGS } from "@/consts/tag.consts";
import { useSwrKey } from "@/components/hooks/useSwrKey";

interface CreateVehicleForCustomerDialogProps {
    disclosure: UseDisclosureProps;
    base?: NewVehicleBase;
    id: any
}

const CreateVehicleForCustomerDialog = ({ disclosure, base, id }: CreateVehicleForCustomerDialogProps) => {

    const { createDoc, loading } = useFrappeCreateDoc()

    const create = (values: any) => {
        toast.promise(createDoc("Vehicle", values), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success(res: any) {
                disclosure.onClose();
                formik.resetForm();
                keyInvalidator([useSwrKey(CUSTOMER_TAGS.VIEW_VEHICLE, id) || ""])

                return "Vehicle created successfully!";
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            custom_ownership: id
        },
        validationSchema: Yup.object({
            custom_ownership: Yup.string().required("Owner is required"),
            license_plate: Yup.string().required("Vehicle registration number is required"),
            last_odometer: Yup.number().required("Last odometer reading is required"),
            custom_type: Yup.string().required("Vehicle type is required"),
            fuel_type: Yup.string().required("Fuel type is required"),
        }),
        onSubmit: create
    })

    useEffect(() => {
        if (base) {
            const baseObj = base.build() as any
            formikValueSetter(formik, baseObj)
        }
    }, [base])

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <>

            <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
                <DialogContent className="max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>Create New Vehicle</DialogTitle>
                        <DialogDescription>
                            Create new vehicle in the system
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
                        <FormInput
                            isDisabled={loading}
                            isRequired
                            label="Registration No"
                            name="license_plate"
                            formik={formik}
                        />

                        <FormInput
                            isDisabled
                            isRequired
                            label="Owner"
                            name="custom_ownership"
                            formik={formik}
                        />

                        <FormDropDown
                            isDisabled={loading}
                            isRequired
                            label="Type"
                            name="custom_type"
                            formik={formik}
                            options={VEHICLE_TYPE_LIST}
                        />

                        <FormDropDown
                            isDisabled={loading}
                            isRequired
                            label="Fuel Type"
                            name="fuel_type"
                            formik={formik}
                            options={VEHICLE_FUEL_TYPE_LIST}
                        />

                        <FormInput
                            type="number"
                            isDisabled={loading}
                            isRequired
                            label="Odometer Reading"
                            name="last_odometer"
                            formik={formik}
                        />

                        <FormInput
                            isDisabled={loading}
                            label="Model"
                            name="model"
                            formik={formik}
                        />

                        <FormDropDown
                            isDisabled={loading}
                            label="Manufacturer"
                            name="make"
                            formik={formik}
                            options={VEHICLE_MANUFACTURER_LIST}
                        />

                    </div>
                    <DialogFooter className="gap-3">
                        <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                        <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                            {loading && <LoaderIcon className="animate-spin" />}
                            Save changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default CreateVehicleForCustomerDialog;
