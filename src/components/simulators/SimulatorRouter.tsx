import React from 'react';
import type { SimulatorId } from '../../types/course';
import { NotationAnatomySimulator } from './NotationAnatomySimulator';
import { RecursionStackSimulator } from './RecursionStackSimulator';
import { MesinKataSimulator } from './MesinKataSimulator';
import { LinkedListSimulator } from './LinkedListSimulator';
import { RecursiveListSimulator } from './RecursiveListSimulator';
import { BinaryTreeSimulator } from './BinaryTreeSimulator';
import { BstSimulator } from './BstSimulator';
import { GraphSimulator } from './GraphSimulator';
import { MultiListTopoSimulator } from './MultiListTopoSimulator';
import { ComplexitySimulator } from './ComplexitySimulator';

interface SimulatorRouterProps {
  simulatorId: SimulatorId;
}

export const SimulatorRouter: React.FC<SimulatorRouterProps> = ({ simulatorId }) => {
  switch (simulatorId) {
    case 'notation-anatomy':
      return <NotationAnatomySimulator />;
    case 'recursion-stack':
      return <RecursionStackSimulator />;
    case 'mesin-kata':
      return <MesinKataSimulator />;
    case 'linked-list':
      return <LinkedListSimulator />;
    case 'recursive-list':
      return <RecursiveListSimulator />;
    case 'binary-tree':
      return <BinaryTreeSimulator />;
    case 'bst':
      return <BstSimulator />;
    case 'graph-reps':
      return <GraphSimulator />;
    case 'multilist-topo':
      return <MultiListTopoSimulator />;
    case 'complexity':
      return <ComplexitySimulator />;
  }
};
