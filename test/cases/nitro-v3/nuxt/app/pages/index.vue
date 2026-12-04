<template>
  <div>
    <div id="data">{{ data }}</div>
    <RenderCacheable cache-key="random-value">
      <RandomValue />
    </RenderCacheable>
  </div>
</template>

<script lang="ts" setup>
import { useCachedAsyncData } from '#imports'

const { data } = await useCachedAsyncData(
  'random-value',
  () => Promise.resolve(Math.random().toString()),
  { serverMaxAge: 'permanent' },
)
</script>
