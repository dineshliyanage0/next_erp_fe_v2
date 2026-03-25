import React, { useEffect, useState } from "react";
import {
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import * as LucideIcons from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useFrappeGetCall } from "frappe-react-hooks";
import { COMPANY } from "@/consts/methods.consts";
import { get } from "lodash";
import SidebarItemPopOver from "./sidebar-components/SidebarItemPopOver";
import { COMPANY_TAGS } from "@/consts/tag.consts";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  name: string;
  label: string;
  icon: string;
  path: string | null;
  disabled: number;
  show: number;
  expanded: number;
  access_restricted: number;
  has_children: boolean;
  children?: NavItem[];
  roles: []
}

interface TreeNodeProps {
  node: NavItem;
  level?: number;
  selectedNode: string | null;
  onSelect: (node: NavItem) => void;
  expandedNodes: Set<string>;
  onToggleExpand: (nodeName: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  node,
  level = 0,
  onSelect,
  selectedNode,
  expandedNodes,
  onToggleExpand,
}) => {
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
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

  const IconComponent = (LucideIcons as any)[node.icon] || LucideIcons.Folder;

  return (
    <div className="select-none">
      <div
        className={`flex items-center py-1 px-2 cursor-pointer hover:bg-gray-100 rounded-md transition-colors ${isSelected ? "bg-gray-100" : ""
          }`}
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
          <SidebarItemPopOver data={node}>
            <span
              className="text-sm text-gray-800 truncate hover:text-orange-500 transition-colors cursor-pointer"
              title={node.label}
              onClick={(e) => e.stopPropagation()}
            >
              {node.label}
            </span>
          </SidebarItemPopOver>
          <div>
            {node.roles &&
              node.roles.length > 0 &&
              node.roles.map((role: string, index: number) => (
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
          {node.children?.map((child) => (
            <TreeNode
              key={child.name}
              node={child}
              level={level + 1}
              selectedNode={selectedNode}
              onSelect={onSelect}
              expandedNodes={expandedNodes}
              onToggleExpand={onToggleExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const SidebarTree: React.FC = () => {
  const [treeData, setTreeData] = useState<NavItem[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const { data: _data }: any = useFrappeGetCall(
    COMPANY.GET_SIDEBAR,
    {},
    COMPANY_TAGS.GET_SIDEBAR_TREE,
    { keepPreviousData: true }
  );

  const data = get(_data, "message.config.navigation_items", []);

  useEffect(() => {
    setTreeData(data);
    const allExpanded = new Set<string>();
    const collect = (items: NavItem[]) => {
      items.forEach((item) => {
        if (item.has_children && item.children && item.children.length > 0) {
          allExpanded.add(item.name);
          collect(item.children);
        }
      });
    };
    collect(data);
    setExpandedNodes(allExpanded);
  }, [data]);

  const handleNodeSelect = (node: NavItem) => {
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
    const collect = (items: NavItem[]) => {
      items.forEach((item) => {
        if (item.has_children && item.children && item.children.length > 0) {
          all.add(item.name);
          collect(item.children);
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
          <h3 className="text-lg font-medium">Navigation Sidebar</h3>
          <p className="text-sm text-muted-foreground">
            Configure your navigation sidebar settings below.
          </p>
        </div>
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
      </div>

      {treeData.map((node) => (
        <TreeNode
          key={node.name}
          node={node}
          selectedNode={selectedNode}
          onSelect={handleNodeSelect}
          expandedNodes={expandedNodes}
          onToggleExpand={handleToggleExpand}
        />
      ))}
    </>
  );
};

export default SidebarTree;
