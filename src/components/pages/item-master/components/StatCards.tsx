import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ITEM_MASTER } from "@/consts/methods.consts";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts";
import { currencyFormatter, stringIsEmpty } from "@/utils/utils";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import { CircleArrowOutDownLeft, CircleArrowOutUpRight, Layers, RefreshCw } from "lucide-react";
import { useParams } from "react-router-dom";


const StatCards = () => {
    const id = decodeURIComponent(location.pathname.replace(/^\/app\/item-master\//, ""));

    const swrKey = ITEM_MASTER_TAGS.ITEM_MASTER_VIEW + id

    const { data: _itemData, isLoading }: any = useFrappeGetCall(
        ITEM_MASTER.GET,
        { id: id },
        swrKey
    )

    const data: any = get(_itemData, 'message', {}) || {}

    console.log(_itemData,'adadad')

    return (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            <Card className="bg-primary text-stone-100">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium ">
                        Selling Rate
                    </CardTitle>
                    <CircleArrowOutUpRight />
                </CardHeader>
                <CardContent >
                    <div className="text-2xl font-bold">
                        {
                            (!isLoading && !isEmpty(data?.selling_price)) ?
                                currencyFormatter(data?.selling_price?.price_list_rate) : "N/A"
                        }

                    </div>
                    {data?.selling_price?.valid_from && <p className="text-xs text-white">
                        Valid from {stringIsEmpty((data?.selling_price?.valid_from))}
                    </p>}
                </CardContent>
            </Card>

            <Card className="bg-primary text-stone-100">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium ">
                        Buying Rate
                    </CardTitle>
                    <CircleArrowOutDownLeft />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {
                            (!isLoading && !isEmpty(data?.buying_price)) ?
                                currencyFormatter(data?.buying_price?.price_list_rate) : 'N/A'
                        }
                    </div>
                    {data?.buying_price?.valid_from && <p className="text-xs text-white">
                        Valid from {stringIsEmpty((data?.buying_price?.valid_from))}
                    </p>}
                </CardContent>
            </Card>

            <Card className="bg-primary text-stone-100">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium ">
                        Current Total Stock
                    </CardTitle>

                    <Layers />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {
                            !isLoading &&
                            stringIsEmpty(data?.total_stock)}
                    </div>
                    {data?.warehouse_count > 0 && <p className="text-xs text-white">
                        Available in {stringIsEmpty(data?.warehouse_count)} warehouses
                    </p>}
                </CardContent>
            </Card>
        </div>
    )
}

export default StatCards