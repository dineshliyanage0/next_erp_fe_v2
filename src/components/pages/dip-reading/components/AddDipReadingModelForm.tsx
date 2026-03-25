import { useFormik } from "formik";
import * as Yup from "yup";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { Button } from "@/components/ui/button.tsx";
import { FC, useEffect } from "react";
import { useFrappePostCall } from "frappe-react-hooks";
import { DIP_READING_TAGS } from "@/consts/tag.consts.ts";
import { toast } from "sonner";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { DIP_READING } from "@/consts/methods.consts.ts";
import { get } from "lodash";
import { htmlSanitizer } from "@/components/libs/libs";

interface IProps {
    onClose: Function
    onSuccess: (warehouseId: string) => void;
}

const AddDipReadingModelForm: FC<IProps> = ({ onClose, onSuccess }) => {
    const { call } = useFrappePostCall(DIP_READING.CREATE, {
        invalidateKeys: [
            DIP_READING_TAGS.LIST,
            DIP_READING_TAGS.DIP_READING_CHANGE_LOG
        ]
    })

    const create = (values: any) => {
        toast.promise(call(values), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(_res: any) {
                onSuccess(values.warehouse)
                return "The dip reading was successfully added";
            },
            finally() {
                formik.resetForm()
                onClose()
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            "warehouse": "",
            "dip_reading": "",
            "book_reading": "",
            warehouse_meta: {}
        },
        validationSchema: Yup.object({
            warehouse: Yup.string().required("Warehouse is required"),
            dip_reading: Yup.string().required("Dip Reading is required"),
            book_reading: Yup.string().required("Book Reading is required"),
        }),
        onSubmit: create
    });

    useEffect(() => {
        if (formik.dirty) {
            const value = get(formik.values, "warehouse_meta.qty", 0)
            formik.setFieldValue("book_reading", value)
        }
    }, [formik.values?.warehouse_meta]);

    const onCancelActionHandler = () => {
        formik.resetForm()
        onClose()
    }

    return (
        <>
            <FormDropDown label="Warehouse" name="warehouse" formik={formik} isRequired
                method="ro_dist.api.dip_reading.get_warehouse_list" />
            <FormInput type="text" label="Dip Reading" name="dip_reading" formik={formik} isRequired />
            <FormInput type="text" isDisabled={true} label="Book Reading" name="book_reading" formik={formik}
                isRequired />
            <div className="flex justify-end gap-3 -mb-6">
                <Button onClick={onCancelActionHandler} variant="destructive">Cancel</Button>
                <Button onClick={formik.submitForm} disabled={!formik.dirty}>Save</Button>
            </div>
        </>
    )
}

export default AddDipReadingModelForm