import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { EditableTupleCardLineSearchableSelectProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useFormikX } from "@/components/hooks/useFormikX";
import { useObjChange } from "@/components/hooks/useObjChange";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { useTupleCardDirtyDetector } from "@/components/hooks/useTupleCardDirtyDetector";
import AvailableStockDataTable from "@/components/pages/warehouse/components/AvailableStockDataTable.tsx";
import { COMMON } from "@/consts/methods.consts";
import { WAREHOUSE_TAG } from "@/consts/tag.consts";
import { dateFormatter, frappeErrorHandlerV2 } from "@/utils/utils";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const ViewWarehousePage = () => {
    const { id } = useParams()
    const navigate = useNavigate();

    const { showConfirmationDialog } = useConfirmationDialog();
    const swrKey = id ? useSwrKey(WAREHOUSE_TAG.VIEW, id) : null

    const { data, isLoading } = useFrappeGetDoc(
        'Warehouse',
        id,
        swrKey
    )
    const { deleteDoc, loading } = useFrappeDeleteDoc()
    const { updateDoc } = useFrappeUpdateDoc()

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            warehouse_name: Yup.string()
                .required("Warehouse Name is required")
                .matches(/^[^/]*$/, "Warehouse Name should not contain '/'"),
        }),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })

    const formik = formikX.formik;

    const isChange = useTupleCardDirtyDetector(formik)

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc("Warehouse", id, values), {
                loading: "Updating...",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res) {
                    keyInvalidator([swrKey as any, WAREHOUSE_TAG.WAREHOUSE_LIST])
                    return "The warehouse was successfully updated";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const deleteHandler = () => {
        toast.promise(deleteDoc('Warehouse', id), {
            loading: 'deleting...',
            error: (error: any) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                keyInvalidator([swrKey as any, WAREHOUSE_TAG.WAREHOUSE_LIST])
                navigate("/app/warehouse")
                return "Warehouse has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
        }
    }, [JSON.stringify(data)])

    const editableConfigs = {
        warehouse_name: {
            formikX,
            name: "warehouse_name",
            type: "input",
        } as EditableTupleCardLineTextProps,
        warehouse_type: {
            formikX,
            name: "warehouse_type",
            type: 'searchable',
            methodBody: {
                doctype: 'Warehouse Type',
                reference_doctype: 'Warehouse',
                page_length: 10
            },
            method: COMMON.SEARCH
        } as EditableTupleCardLineSearchableSelectProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            isLoading: loading || isLoading,
            onClick: formik.submitForm,
            buttonVariant: "default",
            hide: !isChange
        },
        {
            text: "Delete",
            isLoading: loading || isLoading,
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Warehouse",
                    description: "Are you sure you want to delete this warehouse?",
                    onConfirm: deleteHandler
                })
            },
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={isLoading || loading} title={id ? id : ''} subtitle="Warehouse"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={loading || isLoading} title="Warehouse Information">
                    <TupleCardLine title="Warehouse Name" value={get(formik.values, 'warehouse_name')} />
                    <TupleCardLine title="Warehouse Type" value={get(formik.values, 'warehouse_type', "N/A")} editableConfig={editableConfigs.warehouse_type} />
                </TupleCard>

                <TupleCard isLoading={loading || isLoading} title="Document Information">
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>

            <Panel title="Available Stock">
                <AvailableStockDataTable />
            </Panel>
        </>
    )
}

export default ViewWarehousePage

// const draftConfig = {
//     "colors": {
//         0: "yellow",
//         1: "blue"
//     },
//     "value": {
//         0: "Draft",
//         1: "Submit"
//     }
// }

