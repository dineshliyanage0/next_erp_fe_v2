import { CustomTable } from '@/components/common/custom-table/CustomTable';
import { useCustomTable } from '@/components/hooks/useCustomTable';
import useIsLoading from '@/components/hooks/useIsLoading';
import { useRequestData } from '@/components/hooks/useRequestData';
import { GL_DETERMINATION, ITEM_GROUP } from '@/consts/methods.consts';
import { ColumnDef } from '@tanstack/react-table';
import { useFormik } from 'formik';
import { useFrappeGetCall } from 'frappe-react-hooks';
import { get } from 'lodash';
import { useNavigate } from 'react-router-dom';

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    }
}

const AssignedItemsTable = ({ id }: any) => {
    const { sortHandler, linkHandler } = useCustomTable()
    const navigate = useNavigate()

    const { data: response, isLoading, isValidating } = useFrappeGetCall(ITEM_GROUP.GET_ITEMS_FOR_GROUP, { id }, `ITEM_GROUP_ITEMS-${id}`)
    const data = get(response, 'message', [])

    const { payload, setRequestData } = useRequestData();
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const id: string = ctx.row.getValue("name")
                        navigate(`/app/item-master/${id}`)
                    }
                })
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                })
            }
        },
    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    return (
        <>
            <CustomTable
                pagination={false}
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: [],
                    minFilterCount: 3,
                    swrKeyPrefix: "",
                    setRequestData
                }} isLoading={loading} columns={columns} data={data} />
        </>
    )
};

export default AssignedItemsTable;