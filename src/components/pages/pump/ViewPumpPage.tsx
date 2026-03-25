import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange";
import { htmlSanitizer } from "@/components/libs/libs";
import { PUMP } from "@/consts/methods.consts";
import { PUMP_TAG } from "@/consts/tag.consts";
import { dateFormatter, stringIsEmpty } from "@/utils/utils";
import { useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { useRoles } from "@/components/hooks/useRoles.tsx";

const ViewPumpPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const swrKey = 'pump' + id

    const { hasRoles } = useRoles()
    const hasPermission: boolean = hasRoles(["FSMS - Fuel Station Manager"])

    const { showConfirmationDialog } = useConfirmationDialog()

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc({ invalidateKeys: [PUMP_TAG.PUMP_LIST] })
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({ invalidateKeys: [PUMP_TAG.PUMP_LIST, swrKey] })
    const { data: _data, isLoading }: any = useFrappeGetCall(PUMP.GET_PUMP, { id },
        swrKey
    )
    const { data: warehouseData } = useFrappeGetCall(
        PUMP.GET_WAREHOUSE_LIST, {}, PUMP_TAG.WHEREHOUSE_DD
    );

    const data = get(_data, 'message')
    const showLoading = deleting || updating || isLoading

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc("Pump", id, values), {
                loading: 'Updating...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    return "Pump updated successfully";
                },
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        if (id) {
            toast.promise(deleteDoc("Pump", id), {
                loading: "Deleting...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    navigate("/app/pump")
                    return "Pump is deleted successfully";
                },
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            title: Yup.string().required("Title is required"),
            warehouse: Yup.string().required("Warehouse is required"),
            current_reading: Yup.number().required("Current reading is required").typeError('Enter only numbers'),
            item: Yup.string().required("Item is required"),
        }),
        onSubmit: onUpdateDoc
    })

    const formik = formikX.formik;
    const { isChanged, setInitialObj } = useObjChange(formik.values)

    const { data: _itemOptions } = useFrappeGetCall(
        PUMP.GET_ITEM_LIST, { whs: get(formik.values, 'warehouse') }, PUMP_TAG.ITEM + id + get(formik.values, 'warehouse')
    )

    const itemOptions = get(_itemOptions, 'message')

    useEffect(() => {
        if (!isEmpty(data)) {
            const values = {
                title: stringIsEmpty(data?.title),
                warehouse: stringIsEmpty(data?.warehouse),
                current_reading: stringIsEmpty(data?.current_reading),
                item: stringIsEmpty(data?.item),
                item_name: stringIsEmpty(data?.item_name)
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])

    const editableConfigs = {
        title: {
            formikX,
            name: "title",
            type: "input",
        } as EditableTupleCardLineTextProps,
        current_reading: {
            formikX,
            name: "current_reading",
            type: "input",
            editable: hasPermission
        } as EditableTupleCardLineTextProps,
        warehouse: {
            formikX,
            name: "warehouse",
            type: "dropdown",
            options: get(warehouseData, 'message')
        } as EditableTupleCardLineDropdownProps,
        item: {
            formikX,
            name: "item",
            type: "dropdown",
            resolvedValueKeyName: 'item_name',
            options: itemOptions,
        } as EditableTupleCardLineDropdownProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: () => {
                showConfirmationDialog({
                    onConfirm: formik.submitForm
                })
            },
            isDisabled: !isChanged,
            buttonVariant: 'default'
        },
        {
            text: "Delete",
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Pump",
                    description: "Are you sure you want to delete this pump?",
                    onConfirm: onDeleteDoc
                })
            },
            buttonVariant: 'destructive'
        }
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={showLoading} title={id ? id : ''} subtitle="Pump"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={showLoading} title="Pump Information">
                    <TupleCardLine title="Code"
                        value={get(data, 'code')} />
                    <TupleCardLine title="Title" editableConfig={editableConfigs.title}
                        value={formik.values.title} />
                    <TupleCardLine type="link" editableConfig={editableConfigs.warehouse} onLinkClick={() => {
                        navigate(`/app/warehouse/${formik.values.warehouse}`)
                    }} title="Warehouse" value={formik.values.warehouse} />
                    <TupleCardLine editableConfig={editableConfigs.current_reading} title="Current Reading"
                        value={formik.values.current_reading} />
                    <TupleCardLine
                        type="link" onLinkClick={() => {
                            navigate(`/app/item-master/${formik.values.item}`)
                        }}
                        editableConfig={editableConfigs.item} title="Item Name" value={get(formik.values, 'item_name')} />
                </TupleCard>

                <TupleCard isLoading={showLoading} title="Document Information">
                    {/* <TupleCardLine type="badge" colorSchema="yellow" title="Document Status" value="Draft" /> */}
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>
        </>
    )
}

export default ViewPumpPage