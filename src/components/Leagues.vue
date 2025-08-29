<template>
  <v-container fluid class="view-container">
    <v-row justify="center" class="search-form-row">
      <v-col cols="12" md="6">
        <v-sheet class="search-form pa-2 rounded-xl" elevation="2">
          <v-text-field
            v-model="searchTerm"
            label="Искать по названию..."
            variant="solo"
            flat
            clearable
            hide-details
            prepend-inner-icon="mdi-magnify"
            @update:modelValue="handleSearchChange"
          />
        </v-sheet>
      </v-col>
    </v-row>

    <v-row v-if="isFetchingData" class="mt-8 justify-center">
      <v-col cols="12" class="d-flex justify-center">
        <v-progress-linear
          color="accent"
          indeterminate
          rounded
          height="6"
          class="data-loader"
        />
      </v-col>
    </v-row>

    <v-row v-else-if="filteredItems.length === 0" class="mt-8 justify-center">
      <v-col cols="12" md="8">
        <v-card class="no-data-card pa-6 text-center" flat>
          <v-card-title class="text-h6">
            <v-icon color="warning" class="mr-2">mdi-alert-circle-outline</v-icon>
            {{ searchTerm ? 'Нет подходящих результатов' : 'Данные отсутствуют' }}
          </v-card-title>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-else class="mt-8 content-grid-styled">
      <v-col
        v-for="item in paginatedItems"
        :key="item.id"
        cols="12"
        lg="3"
        md="4"
        sm="6"
      >
        <Card
          :ident="item.id"
          :logo="item.emblem"
          :category="item.area.name"
          :label="item.name"
          @activate-item="navigateToDetails"
        />
      </v-col>
    </v-row>

    <v-row v-if="filteredItems.length > pageSize" class="mt-8">
      <v-col cols="12" class="d-flex justify-center">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="7"
          rounded="circle"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api'
import Card from '@/components/Profile.vue'

const navigation = useRouter()

const currentPage = ref(1)
const pageSize = 4
const items = ref([])
const searchTerm = ref('')
const isFetchingData = ref(false)

const totalPages = computed(() => {
  return Math.ceil(filteredItems.value.length / pageSize)
})

const paginatedItems = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return filteredItems.value.slice(start, end)
})

const filteredItems = computed(() => {
  if (!searchTerm.value) return items.value
  const query = searchTerm.value.toLowerCase()
  return items.value.filter((item) => item.name.toLowerCase().includes(query))
})

const handleSearchChange = () => {
  currentPage.value = 1
}

const fetchItems = async () => {
  isFetchingData.value = true
  try {
    const response = await api.get('api/v4/competitions')
    items.value = response.data.competitions
  } catch (error) {
    console.error(error)
  } finally {
    isFetchingData.value = false
  }
}

const navigateToDetails = (payload) => {
  navigation.push(`/league/?id=${payload.ident}`)
}

onMounted(() => {
  fetchItems()
})
</script>

<style scoped>
.view-container {
  padding: 32px;
  background-color: #fafafa;
}

.search-form-row {
  margin-bottom: 32px;
}

.search-form {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}

.data-loader {
  max-width: 600px;
}

.no-data-card {
  border: 1px dashed #e0e0e0;
  background-color: #f8f8f8;
  color: #555;
}

.content-grid-styled {
  justify-content: center;
}
</style>