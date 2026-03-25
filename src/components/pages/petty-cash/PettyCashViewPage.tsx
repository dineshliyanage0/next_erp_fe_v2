import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import _, {get, isEmpty} from "lodash";
import {currencyFormatter, customeJsonParser, dateFormatter, stringIsEmpty} from "@/utils/utils.ts";
import {useObjChange} from "@/components/hooks/useObjChange.ts";
import {useEffect} from "react";
import {useFormikX} from "@/components/hooks/useFormikX.tsx";
import * as Yup from "yup";
import {useNavigate, useParams} from "react-router-dom";
import {useConfirmationDialog} from "@/components/hooks/useConfirmationDialog.tsx";
import {useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc} from "frappe-react-hooks";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import {PETTY_CASH_TAGS} from "@/consts/tag.consts.ts";
import {COMMON, PETTY_CASH, SHIFT} from "@/consts/methods.consts.ts";
import {toast} from "sonner";
import SubmitPettyCashDialog from "@/components/pages/petty-cash/components/SubmitPettyCashDialog.tsx";
import useDisclosure from "@/components/hooks/useDisclosure.tsx";
import {useRoles} from "@/components/hooks/useRoles.tsx";
import {PETTY_CASH_ROLES} from "@/consts/app.consts.ts";
import JournalEntryListDataTable from "@/components/pages/petty-cash/components/JournalEntryListDataTable.tsx";

const PettyCashViewPage = () => {
    let isSelectPumper: boolean
    let isSelectOtherPurpose: boolean
    const {id}: any = useParams()
    const swrKey = PETTY_CASH_TAGS.VIEW + id

    const navigate = useNavigate();
    const disclosure = useDisclosure()
    const {hasRoles} = useRoles()

    const hasPermisson: boolean = hasRoles([PETTY_CASH_ROLES.FUEL_STATION_MANAGER, PETTY_CASH_ROLES.FUEL_STATION_MANAGER])
    const {showConfirmationDialog} = useConfirmationDialog();

    let {data, isLoading} = useFrappeGetCall(PETTY_CASH.GET, {id}, swrKey)
    const {data: purposList} = useFrappeGetCall(COMMON.SEARCH, {
        "txt": "",
        "doctype": "Petty Cash Expense Purpose",
        // "filters": {"docstatus": 0},
    }, "petty-cash-search", {revalidateIfStale: true})
    const {updateDoc, loading: updating} = useFrappeUpdateDoc({
        invalidateKeys: [
            swrKey
        ]
    })
    const {deleteDoc, loading: deleting} = useFrappeDeleteDoc({invalidateKeys: [PETTY_CASH_TAGS.LIST]})

    data = _.get(data, "message", {})

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            shift: Yup.string().required("Shift is required"),
            type: Yup.string().required("Type is required"),
            amount: Yup.number().required("Amount is required"),
            pumper: Yup.string().test(
                'pumper-required-if-type-pumper',
                'Pumper is required if type is Pumper',
                function (value: any) {
                    return this.parent.type !== 'Pumper' || (value && value.trim() !== '')
                }
            ).nullable(),
            purpose: Yup.string().required("Purpose is required"),
            note: Yup.string().test(
                'note-required-if-purpose-other',
                'Note is required if purpose is other',
                function (value: any) {
                    return this.parent?.purpose_meta ? this.parent.purpose_meta.label.toLowerCase() !== 'other' || (value && value.trim() !== '') : true;
                }
            ).nullable(),
        }),
        onSubmit(_values) {
        }
    })

    const showLoading = useIsLoading(updating, isLoading, deleting)
    const isEditable = get(data, 'docstatus') == 0

    const formik = formikX.formik;

    const {isChanged, setInitialObj} = useObjChange(formik.values)

    useEffect(() => {
        if (!isEmpty(data)) {
            const values = {
                shift: get(data, 'shift'),
                type: get(data, 'type'),
                pumper: get(data, 'pumper'),
                pumper_name: get(data, 'pumper_name'),
                purpose: get(data, 'purpose'),
                purpose_title: get(data, 'purpose_title'),
                note: get(data, 'note'),
                amount: get(data, 'amount')
            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])

    const updateHandler = () => {
        if (id) {
            const modifiedValue = structuredClone(formik.values)

            if (!isSelectPumper && modifiedValue.pumper) {
                modifiedValue.pumper = null
            }

            if (!isSelectOtherPurpose && modifiedValue.note) {
                modifiedValue.note = null
            }

            toast.promise(updateDoc("Petty Cash Record", id, modifiedValue), {
                loading: 'Saving',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage, '')
                    return message?.message || error.message || "An error occurred";
                },
                success() {
                    return "Sales invoice updated successfully";
                },
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const deleteHandler = () => {
        toast.promise(deleteDoc('Petty Cash Record', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || error.message || "An error occurred";
            },
            success() {
                navigate("/app/petty-cash/")
                return "Petty Cash has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const editableConfigs = {
        type: {
            formikX,
            name: "type",
            editable: isEditable,
            type: "dropdown",
            options: typeOptions
        } as EditableTupleCardLineDropdownProps,
        pumper: {
            formikX,
            name: "pumper",
            editable: isEditable,
            type: "dropdown",
            method: SHIFT.SEARCH_PUMPER,
            resolvedValueKeyName: "pumper_name"
        } as EditableTupleCardLineDropdownProps,
        purpose: {
            formikX,
            name: "purpose",
            editable: isEditable,
            type: "dropdown",
            resolvedValueKeyName: "purpose_title",
            options: get(purposList, "message", [])
        } as EditableTupleCardLineDropdownProps,
        amount: {
            formikX,
            name: "amount",
            editable: isEditable,
            type: "input",
        } as EditableTupleCardLineTextProps,
        note: {
            formikX,
            name: "note",
            editable: isEditable,
            type: "textarea",
        } as EditableTupleCardLineTextProps
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Submit",
            onClick: () => disclosure.onOpen(),
            buttonVariant: "default",
            hide: !hasPermisson || get(data, 'docstatus') ||  (get(data, 'type') === "Flot")
        },
        {
            text: 'Save',
            onClick: () => {
                showConfirmationDialog({
                    title: "Update Petty Cash",
                    description: "Are you sure you want to update this petty cash?",
                    onConfirm: updateHandler
                })
            },
            hide: get(data, 'docstatus'),
            isDisabled: !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Petty Cash",
                    description: "Are you sure you want to delete this Petty Cash?",
                    onConfirm: deleteHandler
                })
            },
            hide: get(data, 'docstatus'),
            buttonVariant: "destructive"
        }
    ]

    isSelectPumper = formik.values?.type === 'Pumper'
    isSelectOtherPurpose = formik.values?.purpose_meta ? formik.values.purpose_meta.label.toLowerCase() === 'other' : false

    return (
        <>
            <PageHeader formik={formik} enableBackButton title={data?.purpose_title} isLoading={showLoading}
                        subtitle="Petty Cash" status={get(docStatusValues, get(data, 'docstatus'))}
                        statusColorSchema={get(docStatusColour, get(data, 'docstatus'))}
                        actions={pageActions}/>

            <SubmitPettyCashDialog disclosure={disclosure}/>

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={showLoading} title="Petty Cash Information">
                    <TupleCardLine type={"link"} title="Shift" value={formik.values.shift} onLinkClick={() => {
                        navigate(`/app/shift/${formik.values.shift}`)
                    }}/>
                    <TupleCardLine title="Type" editableConfig={editableConfigs.type} value={formik.values.type}/>
                    <TupleCardLine title="Amount" editableConfig={editableConfigs.amount}
                                   value={currencyFormatter(formik.values.amount)}/>
                    {
                        isSelectPumper ? (
                            <TupleCardLine type="link" title="Pumper" editableConfig={editableConfigs.pumper}
                                           onLinkClick={() => {
                                               navigate(`/app/pumpers/${formik.values.pumper}`)
                                           }}
                                           value={stringIsEmpty(formik.values.pumper_name)}/>
                        ) : <></>
                    }
                    <TupleCardLine title="Purpose" editableConfig={editableConfigs.purpose}
                                   value={formik.values.purpose_title}/>
                    {
                        isSelectOtherPurpose ? (
                            <TupleCardLine title="Note" editableConfig={editableConfigs.note}
                                           value={stringIsEmpty(formik.values.note)}/>
                        ) : <></>
                    }
                </TupleCard>

                <TupleCard isLoading={showLoading} title="General Information">
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))}/>
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))}/>
                    <TupleCardLine title="Owner" value={get(data, 'owner')}/>
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')}/>
                </TupleCard>
            </div>

            <JournalEntryListDataTable />
        </>
    )
}

export default PettyCashViewPage

const docStatusColour: any = {
    "0": 'yellow',
    "2": 'red',
    "1": 'green'

}

const docStatusValues = {
    "0": 'Draft',
    "2": 'Cancelled',
    "1": 'Submitted'

}

const typeOptions = [
    {
        label: "Pumper",
        value: "Pumper"
    },
    {
        label: "Flot",
        value: "Flot"
    }
]