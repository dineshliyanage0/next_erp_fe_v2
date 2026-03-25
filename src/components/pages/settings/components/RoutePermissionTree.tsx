import React, { useEffect, useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  Route,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useFrappeGetCall } from "frappe-react-hooks";
import { COMPANY } from "@/consts/methods.consts";
import { COMPANY_TAGS } from "@/consts/tag.consts";
import RoutePermissionItemPopOver from "./route-permision-component/RoutePermissionItemPopOver";
interface RouteLineItem {
  name: string;
  route_title: string;
  path: string;
  allowed_roles: string[];
  access_restricted: number;
  idx?: number;
}
interface RouteItem {
  name: string;
  title: string;
  route_lines: RouteLineItem[];
  total_lines?: number;
}
interface TreeNodeProps {
  node: RouteItem | RouteLineItem;
  level?: number;
  selectedNode: string | null;
  onSelect: (node: RouteItem | RouteLineItem) => void;
  expandedNodes: Set<string>;
  onToggleExpand: (nodeName: string) => void;
  isRouteNode?: boolean;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  node,
  level = 0,
  onSelect,
  selectedNode,
  expandedNodes,
  onToggleExpand,
  isRouteNode = false,
}) => {
  const hasChildren = isRouteNode && 'route_lines' in node && Array.isArray(node.route_lines) && node.route_lines.length > 0;
  const isExpanded = expandedNodes.has(node.name);
  const isSelected = selectedNode === node.name;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) {
      onToggleExpand(node.name);
    }
  };

  const handleSelect = () => {
    onSelect(node);
  };

  const IconComponent = Route;
  const routeLineNode = node as RouteLineItem;
  const routeNode = node as RouteItem;

  return (
    <div className="select-none">
      <div
        className={`flex items-center py-1 px-2 cursor-pointer hover:bg-gray-100 rounded-md transition-colors ${isSelected ? "bg-gray-100" : ""}`}
        style={{ paddingLeft: `${level * 20 + 8}px` }}
        onClick={handleSelect}
      >
        <div
          className="flex items-center justify-center w-4 h-4 mr-2"
          onClick={handleToggle}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            )
          ) : (
            <span className="w-4 h-4" />
          )}
        </div>

        <div className="flex items-center mr-2">
          <IconComponent className="w-4 h-4 text-gray-600" />
        </div>

        <div className="flex items-center gap-20">
          {!isRouteNode ? (
            <RoutePermissionItemPopOver data={node}>
              <span
                className="text-sm text-gray-800 truncate hover:text-orange-500 transition-colors cursor-pointer"
                title={routeLineNode.route_title}
                onClick={(e) => e.stopPropagation()}
              >
                {routeLineNode.route_title}
              </span>
            </RoutePermissionItemPopOver>
          ) : (
            <span
              className="text-sm text-gray-800 truncate"
              title={routeNode.title}
              onClick={(e) => e.stopPropagation()}
            >
              {routeNode.title}
            </span>
          )}

          <div>
            {!isRouteNode && routeLineNode.allowed_roles &&
              routeLineNode.allowed_roles.length > 0 &&
              routeLineNode.allowed_roles.map((role: string, index: number) => (
                <Badge
                  key={index}
                  className="ml-2 bg-gray-600 !text-xs !font-normal hover:bg-gray-500"
                >
                  {role}
                </Badge>
              ))}
          </div>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {routeNode.route_lines?.map((child) => (
            <TreeNode
              key={child.name}
              node={child}
              level={level + 1}
              selectedNode={selectedNode}
              onSelect={onSelect}
              expandedNodes={expandedNodes}
              onToggleExpand={onToggleExpand}
              isRouteNode={false}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const RoutePermissionTree: React.FC = () => {
  const [treeData, setTreeData] = useState<RouteItem[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const { data: _data }: any = useFrappeGetCall(
    COMPANY.GET_ROUTE_TREE,
    {},
    COMPANY_TAGS.GET_ROUTE_TREE,
    { keepPreviousData: true }
  );

  const data = _data?.message?.routes || [];

  useEffect(() => {
    setTreeData(data);
    const allExpanded = new Set<string>();
    const collect = (items: RouteItem[]) => {
      items.forEach((item) => {
        if (item.route_lines && item.route_lines.length > 0) {
          allExpanded.add(item.name);
          collect(item.route_lines as any);
        }
      });
    };
    collect(data);
    setExpandedNodes(allExpanded);
  }, [data]);

  const handleNodeSelect = (node: RouteItem | RouteLineItem) => {
    setSelectedNode(node.name);
  };

  const handleToggleExpand = (nodeName: string) => {
    const updated = new Set(expandedNodes);
    if (updated.has(nodeName)) {
      updated.delete(nodeName);
    } else {
      updated.add(nodeName);
    }
    setExpandedNodes(updated);
  };

  const expandAll = () => {
    const all = new Set<string>();
    const collect = (items: RouteItem[]) => {
      items.forEach((item) => {
        if (item.route_lines && item.route_lines.length > 0) {
          all.add(item.name);
          collect(item.route_lines as any);
        }
      });
    };
    collect(treeData);
    setExpandedNodes(all);
  };

  const collapseAll = () => {
    setExpandedNodes(new Set());
  };

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-lg font-medium">Route Permissions</h3>
          <p className="text-sm text-muted-foreground">
            Configure your route permissions below.
          </p>
        </div>
        {treeData.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm">
              {expandedNodes.size > 0 ? "Collapse All" : "Expand All"}
            </span>
            <Switch
              checked={expandedNodes.size > 0}
              onCheckedChange={(checked) => {
                checked ? expandAll() : collapseAll();
              }}
            />
          </div>
        )}
      </div>

      {treeData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
          <Route className="w-10 h-10 mb-3 text-gray-400" />
          <p className="text-sm">No routes available.</p>
        </div>
      ) : (
        treeData.map((node) => (
          <TreeNode
            key={node.name}
            node={node}
            selectedNode={selectedNode}
            onSelect={handleNodeSelect}
            expandedNodes={expandedNodes}
            onToggleExpand={handleToggleExpand}
            isRouteNode={true}
          />
        ))
      )}
    </>
  );
};

export default RoutePermissionTree;