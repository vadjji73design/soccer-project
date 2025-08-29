<template>
  <v-card class="header-main" flat tile>
    <v-container fluid class="fill-height">
      <v-row align="center" no-gutters>
        <v-col cols="auto" class="mr-auto">
          <v-img :src="brandingImage" max-height="60" max-width="100" contain class="header-logo"></v-img>
        </v-col>

        <v-col cols="auto" class="d-flex align-center">
          <v-list class="d-flex pa-0 bg-transparent">
            <v-list-item
              v-for="item in navItems"
              :key="item.path"
              class="pa-0 ma-1"
            >
              <v-btn
                class="nav-link-btn"
                variant="outlined"
                color="primary"
                @click="navigation.push(item.path)"
              >
                {{ item.title }}
              </v-btn>
            </v-list-item>
          </v-list>
        </v-col>
      </v-row>
    </v-container>
  </v-card>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const navigation = useRouter()
const brandingImage = ref('/src/assets/soccer_ball.jpg')
const navItems = ref([
  { title: 'Лиги', path: '/' },
  { title: 'Команды', path: '/teams' }
])
</script>

<style scoped>
.header-main {
  background: linear-gradient(90deg, #f5f5f5 0%, #ffffff 100%);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  min-height: 80px;
  padding: 0 24px;
}

.header-logo {
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.1));
}

.nav-link-btn {
  font-size: 1rem;
  font-weight: 600;
  min-width: 120px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

</style>