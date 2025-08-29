<template>
  <v-hover v-slot="{ isHovering, props }">
    <v-sheet
      class="item-wrapper"
      rounded="lg"
      elevation="4"
      :class="{ 'on-hover': isHovering }"
      v-bind="props"
    >
      <v-container fluid class="pa-0">
        <v-row no-gutters>
          <v-col cols="12" class="d-flex justify-center item-logo-container">
            <v-avatar size="350" rounded="0">
              <v-img :src="logo" />
            </v-avatar>
          </v-col>
          <v-col cols="12">
            <v-card-text class="item-details text-center">
              <div class="item-label">{{ fullTitle }}</div>
              <div class="item-note">{{ category }}</div>
            </v-card-text>
          </v-col>
        </v-row>
      </v-container>
      <v-btn
        block
        variant="elevated"
        color="primary"
        class="mt-auto item-action-btn"
        @click="$emit('activate-item', { ident })"
      >
        Просмотр
      </v-btn>
    </v-sheet>
  </v-hover>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  ident: {
    type: Number,
    required: true,
  },
  logo: {
    type: String,
    default: '/src/assets/placeholder.svg',
  },
  label: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    default: 'Неизвестно',
  },
})

const fullTitle = computed(() => `${props.label}`)

defineEmits(['activate-item'])
</script>

<style scoped>
.item-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.on-hover {
  transform: scale(1.05);
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.2);
}

.item-logo-container {
  background-color: #f5f5f5;
  border-bottom: 2px solid #e0e0e0;
  padding: 15px;
}

.item-details {
  padding: 16px;
}

.item-label {
  font-size: 1.25rem;
  font-weight: 700;
  color: #333; 
}

.item-note {
  font-size: 0.9rem;
  color: #777; 
}

.item-action-btn {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}
</style>