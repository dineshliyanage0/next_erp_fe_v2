import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import StockTransferItemList from "@/components/pages/stock-transfer/components/StockTransferItemList.tsx";
import { STOCK_TRANSFER } from "@/consts/methods.consts.ts";
import { STOCK_ENTRY_TAGS } from "@/consts/tag.consts.ts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import moment from "moment";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

type ItemListRef = {
    items: Array<any>,
    setSourceWarehouse: Function,
    setData: Function
};

const NewStockTransferPage = () => {
    const navigate = useNavigate()
    const itemListRef = useRef<ItemListRef>(null)

    const { showConfirmationDialog } = useConfirmationDialog()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [STOCK_ENTRY_TAGS.STOCK_ENTRY_LIST]
    });
    const create = (values: any) => {
        toast.promise(createDoc("Stock Entry", {
            items: (itemListRef
                && itemListRef.current) ? itemListRef.current.items :
                [], ...values
        }), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success(res: any) {
                const docName = res?.name
                const navigationPath = docName ? `/app/stock-transfer/${docName}` : "/app/stock-transfer"
                navigate(navigationPath, { replace: true })
                return "The item was successfully added";
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            naming_series: "MAT-STE-.YYYY.-",
            stock_entry_type: "",
            posting_date: moment().format('MM-DD-YYYY'),
            posting_time: moment().format('HH:mm:ss'),
            set_posting_time: false,
            from_warehouse: ""
        },
        validationSchema: Yup.object({
            stock_entry_type: Yup.string().required("Stock Entry Type is required"),
        }),
        onSubmit: (values) => {

            if (itemListRef && itemListRef.current && (itemListRef.current.items.length === 0)) {
                toast.warning("Please select at least one item")
                return
            }

            showConfirmationDialog({ onConfirm: () => create(values) })
        }
    });

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        setInitialObj(formik.values)
    }, []);

    useEffect(() => {
        if (itemListRef && itemListRef.current) {
            itemListRef.current.setSourceWarehouse(formik.values.from_warehouse)
        }
    }, [formik.values.from_warehouse]);

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            onClick: () => {
                formik.resetForm()
                if (itemListRef && itemListRef.current) {
                    itemListRef.current.items = []
                    itemListRef.current.setData([])
                }
            },
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Stock Transfer" subtitle="Accounting"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <Panel disabled={loading} title={"Stock Transfer Information"} classNames="grid grid-cols-2 gap-3">
                    <FormDropDown label="Series" formik={formik} options={namingSerious} name="naming_series" />
                    <FormDropDown label="Stock Entry Type" formik={formik}
                        method={STOCK_TRANSFER.GET_STOCK_ENTRY_TYPE_LIST}
                        name="stock_entry_type" />
                    <FormDatePicker label="Posting Date" formik={formik} name="posting_date"
                        isDisabled={!formik.values.set_posting_time} />
                    <FormInput name="posting_time" type="time" formik={formik} label="Posting Time"
                        isDisabled={!formik.values.set_posting_time} />
                    <FormCheckBox formik={formik} name="set_posting_time" label="Edit Posting Date and Time" />
                </Panel>
                <Panel disabled={loading} title={"Warehouse & Project"} classNames="grid grid-cols-2 gap-3">
                    <FormDropDown label="Default Source Warehouse" formik={formik}
                        method={STOCK_TRANSFER.GET_WAREHOUSE_LIST} swrConfig={{ revalidateIfStale: true }}
                        name="from_warehouse" />
                </Panel>
            </div>

            <StockTransferItemList ref={itemListRef} parentFormik ={formik} />
        </>
    )
}

const namingSerious: Array<any> = [
    { label: "MAT-STE-.YYYY.-", value: "MAT-STE-.YYYY.-" }
]

export default NewStockTransferPage