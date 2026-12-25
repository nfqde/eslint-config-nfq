// @ts-nocheck
import {keyframes} from '@emotion/react';
import styled from '@emotion/styled';

const Skeleton = () => <Wrapper><SkeletonLine /></Wrapper>;

Skeleton.displayName = 'Skeleton';

export {Skeleton};

const Wrapper = styled.span``;

const skeleton = keyframes`
    from { background-position: -60vw 0; }
    to { background-position: 90vw 0; }
`;

interface SkeletonLineProps {
    $height?: number;
}

const SkeletonLine = styled.span<SkeletonLineProps>`
    animation-name: ${skeleton};
`;