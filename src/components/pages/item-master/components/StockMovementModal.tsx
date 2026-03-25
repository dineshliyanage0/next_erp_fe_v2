import Modal from "@/components/common/modal/Modal.tsx";
import { useFormik } from "formik";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { ITEM_MASTER } from "@/consts/methods.consts.ts";
import _ from "lodash";
import * as Yup from "yup";
import { toast } from "sonner";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useLoading } from "@/components/common/form-components/hooks/useLoading.tsx";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts.ts";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import useDisclosure from "@/components/hooks/useDisclosure.tsx";
import { useParams } from "react-router-dom";
import moment from "moment";
import { useSwrKey } from "@/components/hooks/useSwrKey";

interface IStockMovementModalProps {
    item_code: string | undefined

}

type Ref = {
    formik: any;
    disclosure: any;
    available_qty: Function
};

const StockMovementModal = forwardRef<Ref, IStockMovementModalProps>(({ item_code }, ref) => {
    const { id } = useParams()
    const disclosure = useDisclosure()
    const { hideLoading, showLoading } = useLoading();

    const warehouseSwrKey = useSwrKey(ITEM_MASTER_TAGS.WAREHOUSES_LIST_FOR_STOCK_MOVEMENT, item_code)

    const [availableQty, setAvailableQty] = useState<string>('0')

    const { call } = useFrappePostCall(ITEM_MASTER.STOCK_TRANSFER, {
        invalidateKeys: [`${ITEM_MASTER_TAGS.STOCK_LEVEL_LIST + id}`]
    })

    const create = (values: any) => {
        showLoading();
        toast.promise(call({ item_code: item_code ?? null, ...values }), {
            error: (error: Error) => {
                return error.exception || "An error occurred";
            },
            success() {
                return "Stock movement successfully";
            },
            finally() {
                disclosure.onClose()
                formik.resetForm()
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {
            source: "",
            target: "",
            qty: "",
            posting_date: moment().format('YYYY-MM-DD'),
            posting_time: moment().format('HH:mm'),

        },
        validationSchema: Yup.object({
            target: Yup.string().required("Target warehouse is required"),
            qty: Yup.number().typeError("Quantity must be a number").required("Quantity is required")
                .positive("Quantity must be a positive number")
                .integer("Quantity must be a integer").test("quantity-validation",
                    "You don't have enough quantity available to complete this transfer.", (value: any) => {
                        return Number(value) <= Number(availableQty);
                    }),
        }),
        onSubmit: create
    })

    useImperativeHandle(ref, () => ({
        formik: formik,
        disclosure: disclosure,
        available_qty: setAvailableQty
    }))

    useEffect(() => {
        if (disclosure.isOpen) {
            const postingDate = moment().format('YYYY-MM-DD')
            const postingTime = moment().format('HH:mm')

            formik.setFieldValue('posting_date', postingDate)
            formik.setFieldValue('posting_time', postingTime)
        }
    }, [disclosure.isOpen])

    const { data } = useFrappeGetCall(ITEM_MASTER.GET_ITEM_WAREHOUSE_LIST,
        { id: item_code }, item_code ? warehouseSwrKey : null)

    const warehouseList: Array<any> = _.get(data, "message", [])

    return (
        <>
            <Modal className="min-w-[550px]" modalDialogTrigger={false} title={`Stock Movement of ${item_code}`} isOpen={disclosure.isOpen}
                onOpen={disclosure.setIsOpen} primaryButtonText="Save & Close" primaryAction={formik.submitForm}>
                <div className=" grid grid-cols-2 gap-3">
                    <FormInput type="date" label="Posting Date" formik={formik} name="posting_date" isRequired />
                    <FormInput type="time" label="Posting Time" formik={formik} name="posting_time" isRequired />
                    <FormInput label="From" formik={formik} name="source" isRequired isDisabled />
                    <FormDropDown options={warehouseList} name="target" label="To" formik={formik} isRequired />
                    <FormInput label="Quantity" formik={formik} name="qty" isRequired />
                </div>
            </Modal>
        </>
    )
})

export default StockMovementModal;