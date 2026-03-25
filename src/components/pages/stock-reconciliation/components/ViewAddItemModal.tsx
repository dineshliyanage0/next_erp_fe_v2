import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import Modal from "@/components/common/modal/Modal";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { COMMON, STOCK_RECONCILIATION } from "@/consts/methods.consts";
import { STOCK_RECONCILIATION_TAG } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { get, size } from "lodash";
import moment from "moment";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const ViewAddItemModal = ({ parentFormik, isOpen, onOpen, isLoading }: any) => {

    const {
        call: afterItemSelectCall,
        loading: afterItemSelectLoading
    } = useFrappePostCall(STOCK_RECONCILIATION.GET_STOCK_BALANCE);

    const childFormik = useFormik({
        initialValues: {
        },
        validationSchema: Yup.object({
            item_code: Yup
                .string()
                .required("Item is required"),

            warehouse: Yup
                .string()
                .required("Warehouse is required")
                .typeError('only numbers are allowed'),

            qty: Yup
                .number()
                .required("Quantity is required")
                .typeError('only numbers are allowed'),

            valuation_rate: Yup
                .number()
                .required("Valuation Rate is required")
                .typeError('only numbers are allowed'),

        }),
        onSubmit: (values: any) => {
            if (!get(values, 'item_code')) {
                toast.warning("Please select an item");
                return;
            }

            const itemDropDownLabel = get(values, 'item_code_meta.label');
            const item_name = itemDropDownLabel.includes(',') ? itemDropDownLabel.split(',')[0].trim() : itemDropDownLabel;
            const tableData = get(parentFormik.values, 'items', []);
            const existsItemIndex = tableData.findIndex((item: any, index: number) =>
                item.item_code === values.item_code &&
                item.warehouse === values.warehouse &&
                index !== values.index
            );

            if (existsItemIndex > -1) {
                toast.warning('This item already exists');
                return;
            }

            const newData = [...tableData];

            if (typeof values.index === 'number') {
                newData[values.index] = { ...values, item_name };
            } else {
                newData.push({ ...values, item_name ,  idx: size(tableData) + 1, });
            }

            parentFormik.setFieldValue('items', newData);
            childFormik.resetForm();
            onOpen(false);
        }
    });

    const selectedItem = get(childFormik.values, 'item_code')
    const selectedWarehouse = get(childFormik.values, 'warehouse')

    useEffect(() => {
        childFormik.setFieldValue('qty', 0)
        childFormik.setFieldValue('valuation_rate', 0)
        if (selectedWarehouse && selectedWarehouse) afterItemSelectCall({
            item_code: selectedItem,
            warehouse: selectedWarehouse,
            posting_date: new Date(),
            posting_time: moment().format('HH:mm:ss'),
        }).then((response: any) => {
            const stockAndRate = get(response, 'message')
            const qty = get(stockAndRate, 'qty')
            const rate = get(stockAndRate, 'rate')
            if (qty) childFormik.setFieldValue('qty', qty)
            if (rate) childFormik.setFieldValue('valuation_rate', rate)
        })
    }, [selectedItem, selectedWarehouse])

    return (
        <>
            <Modal
                className={'max-w-[450px]'}
                modalDialogTrigger={false}
                label={"Modal loading state"}
                isOpen={isOpen}
                onOpen={onOpen}
                title={"Add New Item"}
                primaryAction={childFormik.submitForm}
            >

                <div className="grid grid-cols-1 gap-3">
                    <FormSearchableDropdown
                        isDisabled={isLoading}
                        isRequired label="Item"
                        name="item_code"
                        swrKey="new-stock-recon-items"
                        formik={childFormik} method={COMMON.SEARCH} methodBody={{
                            "doctype": "Item",
                            "reference_doctype": "Sales Invoice Item",
                            "query": "erpnext.controllers.queries.item_query",
                            "filters": { "is_sales_item": 1 },
                            "limit": 10

                        }} swrConfig={{ revalidateIfStale: true }} />

                    <FormDropDown
                        isDisabled={isLoading}
                        isRequired
                        label="Warehouse"
                        name="warehouse"
                        formik={childFormik}
                        method={STOCK_RECONCILIATION.GET_WAREHOUSE_LIST}
                        methodBody={{ item_code: childFormik.values.item_code }}
                        swrKey={useSwrKey(STOCK_RECONCILIATION_TAG.WAREHOUSE_LIST_DD, childFormik.values.item_code) as any}
                    />

                    <FormInput
                        isDisabled={afterItemSelectLoading || isLoading}
                        type="number"
                        min={0}
                        label="Quantity"
                        formik={childFormik}
                        name="qty"
                        isRequired
                    />

                    <FormInput
                        isDisabled={afterItemSelectLoading || isLoading}
                        type="number"
                        min={0}
                        label="Valuation Rate"
                        formik={childFormik}
                        name="valuation_rate"
                        isRequired
                    />
                </div>
            </Modal>
        </>
    )
}

export default ViewAddItemModal